import type { Enums } from "@/types/database";
import type { StudioClient } from "./load-studio";

export const fulfillment = {
  pending: "Por confirmar", confirmed: "En cola", production: "En producción", inspection: "Control de calidad",
  ready: "Listo para envío", shipped: "Enviado", delivered: "Entregado", cancelled: "Cancelado",
} satisfies Record<Enums<"fulfillment_state">, string>;

export const stages = {
  queued: "En cola", printing: "Imprimiendo", inspection: "Control de calidad",
  failed: "Por reimprimir", approved: "Aprobada", cancelled: "Cancelada",
} satisfies Record<Enums<"task_state">, string>;

export const events: Record<string, string> = {
  created: "Registro del pedido", paid: "Pago confirmado", shipped: "Envío registrado", delivered: "Entrega confirmada",
  cancelled: "Cancelación", start: "Inicio de impresión", inspect: "Inicio de revisión", approve: "Pieza aprobada",
  fail: "Intento fallido", retry: "Reimpresión en cola", prioritize: "Prioridad alta", normalize: "Prioridad normal",
};

const dateFormat = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City", dateStyle: "medium", timeStyle: "short",
});
export const localDate = (date: string) => dateFormat.format(new Date(date));
export const folio = (id: string) => id.slice(0, 8).toUpperCase();

export const pageSize = 15;
export async function loadOrders(client: StudioClient, page: number, state?: Enums<"fulfillment_state">) {
  const offset = page * pageSize;
  const query = client.from("orders").select("id,contact,created_at,total_centavos,channel,payment,fulfillment", { count: "exact" });
  if (state) query.eq("fulfillment", state);
  return query.order("created_at", { ascending: false }).order("id").range(offset, offset + pageSize - 1);
}

export async function loadOrder(client: StudioClient, id: string) {
  return client.from("orders")
    .select("*, order_items(*, production_tasks(*, print_attempts(*))), order_events(*)")
    .eq("id", id).order("created_at", { referencedTable: "order_events" }).maybeSingle();
}

export async function loadQueue(client: StudioClient, page: number) {
  const offset = page * pageSize;
  return client.from("production_tasks")
    .select("*, order_items!inner(*, orders!inner(id, contact)), filament_movements(batch_id), print_attempts(*)", { count: "exact" })
    .not("state", "in", "(approved,cancelled)").order("priority", { ascending: false })
    .order("purchased_at").order("item_id").order("unit").order("started_at", { referencedTable: "print_attempts" })
    .range(offset, offset + pageSize - 1);
}

export type Order = NonNullable<Awaited<ReturnType<typeof loadOrder>>["data"]>;
export type Job = NonNullable<Awaited<ReturnType<typeof loadQueue>>["data"]>[number];
