import Link from "next/link";
import { z } from "zod";
import type { Tables } from "@/types/database";
import type { StudioClient } from "@/features/admin/load-studio";
import { folio, fulfillment, localDate, pageSize } from "@/features/admin/orders";
import { formatPrice } from "@/lib/money";
import { AdminForm } from "./form";
import { Pagination } from "./orders";

const base = "?seccion=clientes";

function CustomerForm({ customer }: { customer?: Tables<"customers"> }) {
  return <AdminForm label={customer ? "Guardar ficha" : "Crear ficha"} className="studio-paper">
    <h2>Datos de contacto</h2>
    <input type="hidden" name="kind" value="customer" />
    {customer ? <input type="hidden" name="id" value={customer.id} /> :
      <label>Usuario de Instagram<input required name="instagram" placeholder="@usuario" maxLength={120} /></label>}
    <label>Nombre<input name="name" maxLength={120} defaultValue={customer?.name ?? ""} /></label>
    <label>Correo electrónico<input name="email" type="email" maxLength={254} defaultValue={customer?.email ?? ""} /></label>
    <label>Teléfono<input name="phone" type="tel" maxLength={32} defaultValue={customer?.phone ?? ""} /></label>
    <label>Notas internas<textarea name="notes" maxLength={1200} rows={3} defaultValue={customer?.notes ?? ""} /></label>
    <p className="studio-note">Evita guardar datos bancarios o de tarjetas.</p>
  </AdminForm>;
}

async function CustomerDetail({ id, client, page }: { id: string; client: StudioClient; page: number }) {
  const [profile, history] = await Promise.all([
    client.from("customers").select("*").eq("id", id).maybeSingle(),
    client.from("orders").select("id,created_at,payment,fulfillment,total_centavos", { count: "exact" })
      .eq("customer_id", id).order("created_at", { ascending: false }).order("id")
      .range(page * pageSize, (page + 1) * pageSize - 1),
  ]);
  if (!profile.data) return <p role="alert">No se pudo abrir esta ficha. Revisa el enlace.</p>;
  return <>
    <div className="studio-heading"><h1>@{profile.data.instagram}</h1>
      <Link href={`?seccion=pedidos&pedido=nuevo&cliente=${id}`} className="studio-primary">Nuevo pedido ＋</Link></div>
    <div className="studio-columns">
      <section>
        <div className="studio-subhead"><h2>Historial de pedidos</h2><span>{history.count ?? "—"}</span></div>
        {!history.data ? <p role="alert">No pudimos cargar los pedidos. Actualiza la página.</p> : <>
          {!history.data.length && <p className="py-4">Aún no hay pedidos.</p>}
          {history.data.map((order) => <Link key={order.id} href={`?seccion=pedidos&pedido=${order.id}`}
            className="block border-b border-forest/20 py-4 hover:underline">
            <strong>{folio(order.id)} · {formatPrice(order.total_centavos)} ↗</strong>
            <p className="studio-note">{localDate(order.created_at)} · {order.payment === "paid" ? "Pagado" : "Pago pendiente"} · {fulfillment[order.fulfillment]}</p>
          </Link>)}
          <Pagination href={`${base}&cliente=${id}`} count={history.count ?? 0} page={page} />
        </>}
      </section>
      <CustomerForm customer={profile.data} />
    </div>
  </>;
}

export async function Customers({ client, page, selected, search }: {
  client: StudioClient; page: number; selected?: string | string[]; search?: string | string[];
}) {
  if (selected) {
    const parsed = z.uuid().safeParse(selected);
    return <>
      <Link className="studio-link mb-4" href={base}>← Volver a clientes</Link>
      {selected === "nuevo" ? <div className="max-w-xl"><h1 className="mb-6">Nuevo cliente</h1><CustomerForm /></div>
        : parsed.success ? <CustomerDetail id={parsed.data} client={client} page={page} />
          : <p role="alert">Revisa el enlace del cliente.</p>}
    </>;
  }
  const term = typeof search === "string" ? search.trim().slice(0, 120) : "";
  const directory = client.from("customer_directory").select("*", { count: "exact" });
  if (term) {
    const pattern = term.replace(/^@/, "").replace(/[\\%_]/g, "\\$&");
    directory.ilike("instagram", `%${pattern}%`);
  }
  const { data, count } = await directory.order("last_order", { ascending: false, nullsFirst: false })
    .order("instagram").range(page * pageSize, (page + 1) * pageSize - 1);
  return <>
    <div className="studio-heading"><h1>Clientes</h1>
      <Link href={`${base}&cliente=nuevo`} className="studio-primary">Nuevo cliente ＋</Link></div>
    <form key={term} className="mb-6 flex flex-wrap items-end gap-x-5 gap-y-1">
      <input type="hidden" name="seccion" value="clientes" />
      <label className="w-full max-w-sm">Usuario de Instagram<input type="search" name="buscar" defaultValue={term} maxLength={120} /></label>
      <button className="studio-link mb-2">Buscar</button>
      {term && <Link href={base} className="studio-link mb-2">Ver todos</Link>}
    </form>
    <div className="studio-subhead"><h2>Directorio</h2><span>{count ?? "—"}</span></div>
    {!data ? <p role="alert">No pudimos cargar el directorio. Actualiza la página.</p> : <>
      {!data.length && <p className="py-4">{term ? "Sin coincidencias." : "Las fichas se crean también al registrar un pedido de Instagram."}</p>}
      {data.map((customer) => <Link key={customer.id} href={`${base}&cliente=${customer.id}`}
        className="grid items-center gap-2 border-b border-forest/20 py-5 hover:bg-sand/20 sm:grid-cols-3">
        <strong>@{customer.instagram} {customer.name && "· " + customer.name}</strong>
        <p>{customer.paid_orders} {customer.paid_orders === 1 ? "compra" : "compras"} · {formatPrice(customer.spent_centavos)}</p>
        <p className="studio-note sm:text-right">{customer.last_order ? localDate(customer.last_order) : "Sin pedidos"} ↗</p>
      </Link>)}
      <Pagination href={`${base}&buscar=${encodeURIComponent(term)}`} page={page} count={count ?? 0} />
      <p className="studio-hint">Las compras incluyen el envío y excluyen pedidos pendientes de pago o cancelados.</p>
    </>}
  </>;
}
