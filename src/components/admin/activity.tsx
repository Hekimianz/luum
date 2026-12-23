import Link from "next/link";
import type { Json, Tables } from "@/types/database";
import type { StudioClient } from "@/features/admin/load-studio";
import { events, localDate, pageSize } from "@/features/admin/orders";
import { operations, colorName } from "@/features/admin/studio";
import { formatPrice } from "@/lib/money";
import { Pagination } from "./orders";

const entities: Record<string, string> = {
  session: "Acceso al panel", administrators: "Administradores", products: "Productos",
  collections: "Colecciones", product_images: "Fotos", product_variants: "Variantes",
  variant_production: "Especificaciones de impresión", filament_batches: "Lotes",
  filament_movements: "Movimientos de material", orders: "Pedidos", order_items: "Piezas del pedido",
  order_events: "Historial de pedidos", production_tasks: "Producción", print_attempts: "Impresiones",
  customers: "Clientes", discounts: "Descuentos",
};
const actions: Record<string, string> = {
  INSERT: "Alta", UPDATE: "Modificación", DELETE: "Eliminación", login: "Inicio de sesión",
  logout_request: "Solicitud de cierre de sesión",
};
const labels: Record<string, string> = {
  name: "Nombre", description: "Descripción", published: "Publicado", available: "Disponible",
  color_id: "Tono", position: "Posición", size_label: "Tamaño", price_centavos: "Precio",
  manufacturing_days: "Días de fabricación", filament_grams: "Filamento (g)", print_minutes: "Tiempo (min)",
  quantity: "Cantidad", shipping_centavos: "Envío", total_centavos: "Total", payment: "Pago",
  fulfillment: "Preparación", channel: "Canal", priority: "Prioridad alta", state: "Estado", approved: "Aprobada",
  actual_minutes: "Duración (min)", actual_grams: "Consumo (g)", waste_grams: "Merma (g)",
  operation: "Movimiento", grams: "Gramos", physical_grams: "Existencia (g)", reserved_grams: "Reserva (g)",
  available_grams: "Disponibles (g)", active: "Habilitado", kind: "Tipo", amount: "Valor en centésimas",
  minimum_centavos: "Compra mínima", starts_on: "Inicio", ends_on: "Fin", discount_centavos: "Descuento",
  event: "Evento", unit: "Pieza", display_name: "Nombre de acceso", notes: "Notas", email: "Correo",
  phone: "Teléfono", dimensions: "Dimensiones", collection_id: "Colección", object_path: "Archivo",
  alt: "Texto alternativo", reservation_id: "Reserva", started_at: "Inicio", finished_at: "Fin",
  inspected_at: "Revisión", failure_reason: "Motivo", customer_id: "Cliente", paid_at: "Fecha de pago",
  discount_code: "Código", delivery: "Entrega", contact: "Contacto",
};
const values: Record<string,string> = {
  ...operations, ...events, instagram: "Instagram", online: "Tienda", percent: "Porcentaje", fixed: "Monto fijo",
  pending: "Pendiente", paid: "Pagado", confirmed: "Confirmado", production: "En producción",
  inspection: "En revisión", ready: "Listo para envío", shipped: "Enviado", delivered: "Entregado",
  cancelled: "Cancelado", queued: "En cola", printing: "Imprimiendo", failed: "Fallida", approved: "Aprobada",
};

function valueAt(row: Json, key: string) {
  if (!row || typeof row !== "object" || Array.isArray(row) || !(key in row)) return null;
  const value = row[key];
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (typeof value === "number" && key.endsWith("_centavos")) return formatPrice(value);
  if (typeof value === "string") {
    if (key === "color_id") return colorName(value);
    if (key === "event") return events[value] ?? value;
    if (key === "name" || key === "display_name" || key === "size_label") return value;
    return values[value] ?? value;
  }
  return String(value ?? "—");
}

function ActivityRow({ entry }: { entry: Tables<"admin_activity"> }) {
  const source = entry.action === "DELETE" ? entry.previous_values : entry.new_values;
  const detail = valueAt(source, "event") ?? valueAt(source, "operation") ?? valueAt(source, "name")
    ?? valueAt(source, "display_name") ?? (entry.entity === "discounts" ? entry.record_key : null);
  const summary = <div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[1fr_2fr_1fr] sm:gap-5">
    <strong>{entry.actor_name}</strong>
    <div>{entities[entry.entity]} · {actions[entry.action]}{detail && <p className="studio-note">{detail}</p>}</div>
    <time className="studio-note sm:text-right" dateTime={entry.created_at}>{localDate(entry.created_at)}</time>
  </div>;
  if (entry.entity === "session") return <div className="border-b border-forest/20 py-4 pr-6">{summary}</div>;
  return <details>
    <summary>{summary}</summary>
    <div className="studio-paper">
      <p className="studio-note">Registro {entry.record_key}</p>
      <dl className="mt-3">
        {entry.changed_fields.map((field) => {
          const before = valueAt(entry.previous_values, field);
          const after = valueAt(entry.new_values, field);
          if (before === null && after === null && (entry.action !== "UPDATE" || !labels[field])) return null;
          return <div className="grid grid-cols-2 gap-3 border-b border-forest/15 py-2" key={field}>
            <dt>{labels[field] ?? field}</dt>
            <dd>{before === null && after === null ? "Actualizado" : [before, after].filter((v) => v !== null).join(" → ")}</dd>
          </div>;
        })}
      </dl>
    </div>
  </details>;
}

export async function Activity({ client, page, actor, area }: {
  client: StudioClient; page: number; actor?: string | string[]; area?: string | string[];
}) {
  const name = typeof actor === "string" ? actor.trim().slice(0, 80) : "";
  const entity = typeof area === "string" && Object.hasOwn(entities, area) ? area : "";
  const query = client.from("admin_activity").select("*", { count: "exact" }).order("id", { ascending: false });
  if (entity) query.eq("entity", entity);
  if (name) query.ilike("actor_name", name.replace(/[\\%_]/g, "\\$&"));
  const { data, count } = await query.range(page * pageSize, (page + 1) * pageSize - 1);
  return <>
    <div className="studio-heading"><h1>Actividad</h1><span>Hora de CDMX</span></div>
    <form key={name + ":" + entity} className="mb-8 flex flex-wrap items-end gap-x-5 gap-y-1">
      <input type="hidden" name="seccion" value="actividad" />
      <label className="w-full sm:w-56">Responsable<input type="search" name="actor" placeholder="Nombre" maxLength={80} defaultValue={name} /></label>
      <label className="w-full sm:w-72">Sección<select name="area" defaultValue={entity}>
        <option value="">Todas</option>
        {Object.entries(entities).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <button className="studio-primary mb-2">Filtrar</button>
      {(entity || name) && <Link className="studio-link mb-2" href="?seccion=actividad">Ver todo</Link>}
    </form>
    <div className="studio-subhead"><h2>Movimientos</h2><span>{count ?? "—"}</span></div>
    {!data ? <p role="alert">No pudimos consultar la actividad. Actualiza la página.</p> : <>
      {!data.length && <p className="py-4">No hay movimientos para esta consulta.</p>}
      {data.map((entry) => <ActivityRow key={entry.id} entry={entry} />)}
      <Pagination href={`?seccion=actividad&actor=${encodeURIComponent(name)}&area=${entity}`} page={page} count={count ?? 0} />
      <p className="studio-hint">Una operación puede generar varios movimientos. La bitácora omite datos de contacto, direcciones y notas privadas.</p>
    </>}
  </>;
}
