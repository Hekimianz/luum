import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { AdminInput } from "./forms";
import type { StudioClient } from "./load-studio";

type Saved = { success: string; product?: string; order?: string; customer?: string } | { error: string };

function orderFailure({ code, message }: { code: string; message: string }): Saved {
  switch (message) {
    case "invalid_discount": return { error: "El código ya no aplica. Revisa la vigencia y la compra mínima." };
    case "unavailable_variant": return { error: "Revisa la disponibilidad y los gramos de cada variante." };
    case "missing_material": return { error: "Falta material en el lote seleccionado. Revisa los gramos disponibles." };
    case "invalid_transition": return { error: "La etapa cambió. Actualiza la página y revisa el estado actual." };
    case "active_attempt": return { error: "Registra el resultado de las impresiones activas antes de cancelar." };
    default: return failure(code);
  }
}

function failure(code: string, duplicate = "El registro ya existe. Actualiza la página."): Saved {
  if (code === "23505") return { error: duplicate };
  if (code === "42501") return { error: "Tu cuenta ya no tiene acceso. Inicia sesión de nuevo." };
  if (code === "23514") return { error: "Revisa los datos y el saldo disponible del lote." };
  if (code === "P0002" || code === "PGRST116") return { error: "El registro cambió. Actualiza la página." };
  return { error: "No pudimos guardar el cambio. Revisa los datos e inténtalo nuevamente." };
}

async function uploadPhoto(client: StudioClient, input: Extract<AdminInput, { kind: "photo" }>): Promise<Saved> {
  const source = sharp(await input.file.arrayBuffer(), { limitInputPixels: 50_000_000 });
  const metadata = await source.metadata().catch(() => null);
  if (!metadata || !["jpeg", "png", "webp", "heif", "avif"].includes(metadata.format) || (metadata.pages ?? 1) > 1) {
    return { error: "El archivo no es una fotografía compatible." };
  }
  const data = await source.rotate().resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 }).toBuffer();
  const bucket = client.storage.from("catalog-photos");
  const path = `${input.product}/${input.color}/${randomUUID()}.webp`;
  const upload = await bucket.upload(path, data, { contentType: "image/webp", upsert: false });
  if (upload.error) return { error: "No pudimos subir la foto. Vuelve a intentarlo." };
  const { error } = await client.from("product_images").insert({
    product_id: input.product, color_id: input.color, object_path: path, position: input.position, alt: input.alt,
  });
  if (error) {
    await bucket.remove([path]);
    return failure(error.code, "Ese tono ya tiene una foto en esta posición. Elige otra posición.");
  }
  return { success: "Foto guardada." };
}

export async function saveChange(client: StudioClient, input: AdminInput): Promise<Saved> {
  switch (input.kind) {
    case "customer": {
      const { id, instagram, name, phone, email, notes } = input;
      const fields = { name, phone, email, notes };
      const table = client.from("customers");
      const query = id ? table.update(fields).eq("id", id) : table.insert({ ...fields, instagram: instagram ?? "" });
      const { data, error } = await query.select("id").single();
      return error ? failure(error.code, "Ese usuario ya tiene una ficha en Clientes.") :
        { success: "Ficha guardada.", customer: id ? undefined : data.id };
    }
    case "discount": {
      const { code, amount, active, mode, minimum, start, end } = input;
      const fields = { kind: mode, amount, active, minimum_centavos: minimum, starts_on: start, ends_on: end };
      const table = client.from("discounts");
      const query = input.editing ? table.update(fields).eq("code", code) : table.insert({ code, ...fields });
      const { error } = await query.select("code").single();
      return error ? failure(error.code, "El código ya existe. Edítalo en la lista.") : { success: "Código guardado." };
    }
    case "order": {
      const { data, error } = await client.rpc("create_instagram_order", {
        p_id: input.id, p_contact: input.contact, p_delivery: input.delivery,
        p_shipping: input.shipping, p_lines: input.lines, p_code: input.code || undefined,
      });
      return error ? orderFailure(error) : { success: "Pedido registrado.", order: data };
    }
    case "pay": {
      const { error } = await client.rpc("confirm_instagram_payment", {
        p_order: input.order, p_batches: input.batches,
      });
      return error ? orderFailure(error) : { success: "Pago confirmado y material reservado." };
    }
    case "advance": {
      const { error } = await client.rpc("advance_order", { p_order: input.order, p_target: input.target });
      return error ? orderFailure(error) : { success: "Pedido actualizado." };
    }
    case "start": case "inspect": case "retry": case "prioritize": case "normalize": case "fail": case "approve": {
      if (input.kind === "approve" && input.waste >= input.grams) {
        return { error: "La merma debe ser menor que el consumo total de una pieza aprobada." };
      }
      const { error } = await client.rpc("change_production_task", {
        p_task: input.task, p_action: input.kind, p_version: input.version,
        ...("batch" in input && { p_batch: input.batch }),
        ...("grams" in input && { p_grams: input.grams, p_minutes: input.minutes }),
        ...(input.kind === "approve" && { p_waste: input.waste }),
        ...(input.kind === "fail" && { p_reason: input.reason }),
      });
      return error ? orderFailure(error) : { success: "Producción actualizada." };
    }
    case "collection": {
      const { id, name, published } = input;
      const table = client.from("collections");
      const query = id ? table.update({ name, published }).eq("id", id) : table.insert({ name, published });
      const { error } = await query.select("id").single();
      return error ? failure(error.code, "Ya existe una colección con ese nombre.") : { success: "Colección guardada." };
    }
    case "product": {
      const { id, name, collection_id, description, published } = input;
      const values = { name, collection_id, description, published };
      const table = client.from("products");
      const query = id ? table.update(values).eq("id", id) : table.insert(values);
      const { data, error } = await query.select("id").single();
      return error ? failure(error.code) : { success: "Producto guardado.", product: id ? undefined : data.id };
    }
    case "variant": {
      const { error } = await client.rpc("save_variant", {
        p_id: input.id, p_product_id: input.product, p_color: input.color, p_size: input.size,
        p_price: input.price, p_available: input.available, p_dimensions: input.dimensions,
        p_grams: input.grams, p_days: input.days, p_minutes: input.minutes,
      });
      return error ? failure(error.code, "Ese tamaño y tono ya existen. Edita la variante.") : { success: "Variante guardada." };
    }
    case "photo": return uploadPhoto(client, input);
    case "removePhoto": {
      const { error } = await client.from("product_images").delete().match({
        product_id: input.product, color_id: input.color, position: input.position, object_path: input.path,
      }).select("object_path").single();
      if (error) return failure(error.code);
      const removal = await client.storage.from("catalog-photos").remove([input.path]);
      return { success: removal.error ? "Foto retirada del catálogo. Revisa el archivo en Storage." : "Foto retirada." };
    }
    default: {
      const { error } = await client.rpc("record_filament", {
        p_id: input.id, p_operation: input.kind, p_note: input.note,
        ...("grams" in input && { p_grams: input.grams }),
        ...("lot" in input && { p_color: input.color, p_lot: input.lot }),
        ...("batch" in input && { p_batch_id: input.batch }),
        ...("reservation" in input && { p_reservation_id: input.reservation }),
      });
      return error ? failure(error.code, "Este movimiento o reserva ya se procesó. Actualiza el historial.") :
        { success: "Movimiento registrado." };
    }
  }
}
