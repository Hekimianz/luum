import Link from "next/link";
import { z } from "zod";
import { events, folio, fulfillment, loadOrder, loadOrders, localDate, stages, pageSize, type Order } from "@/features/admin/orders";
import type { Studio, StudioClient } from "@/features/admin/load-studio";
import { colorName, grams } from "@/features/admin/studio";
import { formatPrice } from "@/lib/money";
import { availability, localDay } from "@/features/discounts/discount";
import { AdminForm } from "./form";
import { NewOrder } from "./new-order";

const base = "?seccion=pedidos";

export function Pagination({ page, count, href }: { page: number; count: number; href: `?seccion=${string}` }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      {page > 0 && <Link className="studio-link" href={`${href}&pagina=${page - 1}`}>← Anterior</Link>}
      {(page + 1) * pageSize < count && <Link className="studio-link ml-auto" href={`${href}&pagina=${page + 1}`}>Siguiente →</Link>}
    </div>
  );
}

export function LotPicker({ batches, color, amount, name, label }: {
  batches: Studio["batches"]; color: string; amount: number; name: string; label: string;
}) {
  const lots = batches.filter((b) => b.color_id === color && b.material_code === "elegoo-matte-pla-175");
  const enough = lots.some((b) => (b.available_grams ?? 0) >= amount);
  return (
    <>
      <label>{label} · {colorName(color)} · {grams(amount)}
        <select required name={name} defaultValue="">
          <option value="">Selecciona el lote</option>
          {lots.map((lot) => <option key={lot.id} value={lot.id} disabled={(lot.available_grams ?? 0) < amount}>
            {lot.lot} · {grams(lot.available_grams ?? 0)} disponibles
          </option>)}
        </select>
      </label>
      {!enough && <p className="studio-hint">Ningún lote alcanza para esta cantidad. <Link className="studio-link"
        href="?seccion=materiales">Revisar inventario</Link></p>}
    </>
  );
}

function OrderActions({ order, batches }: { order: Order; batches: Studio["batches"] }) {
  const state = order.fulfillment;
  const paid = order.payment === "paid";
  const target = state === "ready" ? "shipped" : state === "shipped" ? "delivered" : null;
  return (
    <section className="studio-paper">
      <h2>{fulfillment[state]}</h2>
      <p className="mt-4 whitespace-pre-wrap">{order.delivery}</p>
      {state === "pending" && order.channel === "instagram" && (
        <AdminForm label="Confirmar pago externo" secondary={false} confirm={`¿Verificaste que recibiste ${formatPrice(order.total_centavos)} MXN? Se reservará el material y se crearán las tareas.`}>
          <input type="hidden" name="kind" value="pay" />
          <input type="hidden" name="order" value={order.id} />
          <p className="studio-hint">Elige un lote por variante. Confirma solo después de verificar el pago completo.</p>
          {order.order_items.map((item) => <LotPicker key={item.id} batches={batches} name={`lot-${item.id}`}
            label={`${item.product_name} · ${item.size_label}`} amount={item.filament_grams * item.quantity} color={item.color_id} />)}
        </AdminForm>
      )}
      {paid && ["confirmed", "production", "inspection"].includes(state) &&
        <Link href="?seccion=produccion" className="studio-primary mt-6">Ir a producción →</Link>}
      {target && <AdminForm key={target} label={target === "shipped" ? "Marcar como enviado" : "Marcar como entregado"}>
        <input type="hidden" name="kind" value="advance" />
        <input type="hidden" name="target" value={target} />
        <input type="hidden" name="order" value={order.id} />
      </AdminForm>}
      {!["shipped", "delivered", "cancelled"].includes(state) &&
        <AdminForm label="Cancelar pedido" confirm={paid ? "¿Cancelar el pedido y liberar material pendiente? El pago no se reembolsa automáticamente." : "¿Cancelar el pedido?"}>
          <input type="hidden" name="kind" value="advance" />
          <input type="hidden" name="target" value="cancelled" />
          <input type="hidden" name="order" value={order.id} />
        </AdminForm>}
      {paid && state === "cancelled" && <p className="studio-hint">Revisa el reembolso por separado. La cancelación conserva el registro del pago.</p>}
    </section>
  );
}

function OrderDetail({ order, batches, userId }: { order: Order; batches: Studio["batches"]; userId: string }) {
  return (
    <div className="studio-columns">
      <section>
        <div className="studio-subhead"><h2>{order.contact}</h2><strong>{order.payment === "paid" ? "Pagado" : "Pago pendiente"}</strong></div>
        <p className="studio-note">{order.channel === "instagram" ? "Instagram" : "Tienda"} · {localDate(order.created_at)}</p>
        {order.customer_id && <Link className="studio-link" href={`?seccion=clientes&cliente=${order.customer_id}`}>Ver ficha del cliente ↗</Link>}
        {order.order_items.map((item) => (
          <details key={item.id}>
            <summary>{item.quantity} × {item.product_name} · {colorName(item.color_id)} · {item.size_label}
              <span>{formatPrice(item.price_centavos * item.quantity)}</span></summary>
            <p>{item.collection_name} · {formatPrice(item.price_centavos)} por pieza · {grams(item.filament_grams)}</p>
            <p className="studio-hint">{item.description} {item.dimensions}</p>
            {item.production_tasks.map((task) => <div key={task.id} className="mt-2">
              <strong>Pieza {task.unit} · {stages[task.state]}</strong>
              {task.print_attempts.map((attempt) => <p key={attempt.id} className="studio-note">
                {localDate(attempt.started_at)} · {attempt.finished_at
                  ? `${attempt.approved ? "Aprobada" : attempt.failure_reason} · ${attempt.actual_minutes} min · ${attempt.actual_grams} g · ${attempt.waste_grams} g de merma`
                  : "En proceso"}
              </p>)}
            </div>)}
          </details>
        ))}
        {order.discount_code && <p className="my-4 flex justify-between gap-3">Descuento · {order.discount_code} <span>−{formatPrice(order.discount_centavos)}</span></p>}
        <p className="my-4 flex justify-between">Envío <span>{formatPrice(order.shipping_centavos)}</span></p>
        <div className="studio-subhead"><strong>Total en MXN</strong><strong className="text-xl">{formatPrice(order.total_centavos)}</strong></div>
        <details><summary>Historial del pedido</summary>
          <ol className="space-y-3">{order.order_events.map((event) => (
            <li key={event.id}>{events[event.event] ?? event.event} · {fulfillment[event.fulfillment]}
              <p className="studio-note">{localDate(event.created_at)} · {event.actor_name ?? "Admin " + folio(event.actor_id)}{event.actor_id === userId && " (tú)"}</p>
            </li>
          ))}</ol>
        </details>
      </section>
      <OrderActions order={order} batches={batches} />
    </div>
  );
}

export async function Orders({ client, studio, selected, page, userId, filter, customer }: {
  client: StudioClient; studio: Studio; selected: string | string[] | undefined; page: number; userId: string; filter?: string | string[];
  customer?: string | string[];
}) {
  if (selected) {
    const creating = selected === "nuevo";
    const id = z.uuid().safeParse(selected);
    const order = id.success ? (await loadOrder(client, id.data)).data : null;
    const profile = z.uuid().safeParse(customer);
    const [codes, contact] = await Promise.all([
      creating ? client.from("discounts").select("*").eq("active", true).order("code") : null,
      creating && profile.success ? client.from("customers").select("instagram").eq("id", profile.data).maybeSingle() : null,
    ]);
    const today = localDay();
    const options = studio.products.flatMap((p) => p.product_variants
      .filter((v) => v.available && v.variant_production?.filament_grams)
      .map((v) => ({ id: v.id, price: v.price_centavos,
        label: `${p.name} · ${colorName(v.color_id)} · ${v.size_label}${p.published && p.collection?.published ? "" : " · Sin publicar"}` })));
    return <>
      <div className="studio-heading"><h1>{creating ? "Pedido de Instagram" : order ? "Pedido " + folio(order.id) : "Pedido"}</h1>
        <Link className="studio-link" href={base}>Volver a pedidos</Link></div>
      {creating && (codes?.error || (customer && !contact?.data)) ? <p role="alert">No se pudieron cargar los datos del pedido. Revisa el enlace y actualiza la página.</p>
        : creating ? options.length ? <NewOrder options={options} instagram={contact?.data?.instagram}
          discounts={(codes?.data ?? []).filter((rule) => availability(rule, today) === "Activo")} /> :
        <p>Necesitas una variante disponible con gramos de filamento definidos. <Link href="?seccion=productos" className="studio-link">Ver productos</Link></p>
        : order ? <OrderDetail order={order} batches={studio.batches} userId={userId} /> :
          <p role="alert">No se pudo abrir el pedido. Revisa el enlace e inténtalo de nuevo.</p>}
    </>;
  }
  const state = filter === "ready" || filter === "pending" ? filter : undefined;
  const { data, count } = await loadOrders(client, page, state);
  return <>
    <div className="studio-heading"><h1>Pedidos</h1>
      <Link href={`${base}&pedido=nuevo`} className="studio-primary">Nuevo pedido de Instagram ＋</Link></div>
    {!data ? <p role="alert">No pudimos cargar los pedidos. Actualiza la página.</p> : <>
      <div className="studio-subhead"><h2>{state ? fulfillment[state] : "Más recientes"}</h2>
        {state && <Link href={base} className="studio-link">Ver todos</Link>}<span>{count} en total</span></div>
      {!data.length && <p className="py-5">Aún no hay pedidos en esta página.</p>}
      {data.map((order) => (
        <Link key={order.id} href={`${base}&pedido=${order.id}`}
          className="grid items-center gap-2 border-b border-forest/20 py-5 hover:bg-sand/20 sm:grid-cols-3">
          <div><strong>{order.contact} · {folio(order.id)}</strong>
            <p className="studio-note">{order.channel === "instagram" ? "Instagram" : "Tienda"} · {localDate(order.created_at)}</p></div>
          <p>{fulfillment[order.fulfillment]} · {order.payment === "paid" ? "Pagado" : "Pago pendiente"}</p>
          <strong className="sm:text-right">{formatPrice(order.total_centavos)} ↗</strong>
        </Link>
      ))}
      <Pagination page={page} count={count ?? 0} href={state ? `${base}&estado=${state}` : base} />
    </>}
  </>;
}
