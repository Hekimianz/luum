import Link from "next/link";
import { reportDates } from "@/features/admin/forms";
import type { StudioClient } from "@/features/admin/load-studio";
import { formatPrice } from "@/lib/money";

export async function Sales({ client, from, until }: { client: StudioClient; from?: string | string[]; until?: string | string[] }) {
  const parsed = reportDates.safeParse({ from: from ?? "", until: until ?? "" });
  const report = parsed.success ? await client.rpc("sales_report", {
    p_from: parsed.data.from ?? undefined, p_until: parsed.data.until ?? undefined,
  }) : null;
  const rows = report?.data ?? [];
  const channels = rows.filter((row) => row.category === "channel");
  const top = rows.filter((row) => row.category === "product").sort((a, b) => b.units - a.units);
  const maxUnits = top[0]?.units ?? 1;
  function sum(key: "orders" | "units" | "sales" | "shipping" | "savings") {
    return channels.reduce((total, row) => total + row[key], 0);
  }
  return <>
    <div className="studio-heading"><h1>Ventas</h1>
      <form key={JSON.stringify([from, until])} className="grid w-full grid-cols-2 items-end gap-x-3 gap-y-1 max-[360px]:grid-cols-1 sm:flex sm:w-auto sm:flex-wrap sm:gap-x-5">
        <input type="hidden" name="seccion" value="ventas" />
        <label className="min-w-0">Desde<input name="desde" type="date" defaultValue={typeof from === "string" ? from : ""} /></label>
        <label className="min-w-0">Hasta<input name="hasta" type="date" defaultValue={typeof until === "string" ? until : ""} /></label>
        <button className="studio-primary mb-2">Filtrar</button>
        {(from || until) && <Link className="studio-link mb-2" href="?seccion=ventas">Todo el historial</Link>}
      </form>
    </div>
    {!parsed.success ? <p role="alert">Revisa las fechas. El inicio debe ser anterior o igual al fin.</p> :
      !report?.data ? <p role="alert">No pudimos consultar las ventas. Actualiza la página.</p> : <>
      <dl className="studio-stats">
        {[
          ["Ventas de macetas", formatPrice(sum("sales")), "Después de descuentos"],
          ["Pedidos pagados", sum("orders"), sum("units") + (sum("units") === 1 ? " pieza" : " piezas")],
          ["Envíos cobrados", formatPrice(sum("shipping")), "Por separado"],
          ["Descuentos", formatPrice(sum("savings")), "Sobre las macetas"],
        ].map(([name, value, hint]) => <div key={name}><dt>{name}</dt>
          <dd className="!text-[clamp(1.35rem,2.5vw,2.6rem)]">{value}</dd><dd>{hint}</dd></div>)}
      </dl>
      <p className="studio-note mt-5">MXN · Fecha de pago en CDMX, ambas fechas incluidas. Se excluyen los pedidos cancelados y el checkout de prueba.</p>
      <div className="studio-columns mt-10">
        <section>
          <div className="studio-subhead"><h2>Por canal</h2></div>
          {(["instagram", "online"] as const).map((channel) => {
            const item = channels.find((row) => row.label === channel);
            return <div className="flex items-center justify-between gap-4 border-b border-forest/20 py-4" key={channel}>
              <div><strong>{channel === "instagram" ? "Instagram" : "Tienda en línea"}</strong>
                <p className="studio-note">{item?.orders ?? 0} {item?.orders === 1 ? "pedido" : "pedidos"} · {item?.units ?? 0} {item?.units === 1 ? "pieza" : "piezas"}</p></div>
              <strong>{formatPrice(item?.sales ?? 0)}</strong>
            </div>;
          })}
          <p className="mt-6">Total con envío <strong>{formatPrice(sum("sales") + sum("shipping"))}</strong></p>
        </section>
        <section>
          <div className="studio-subhead"><h2>Más vendidos</h2><span>Piezas</span></div>
          {!top.length && <p className="py-4">Sin ventas en este periodo.</p>}
          <ol>{top.map((row, index) => <li key={index} className="py-3">
            <div className="mb-2 flex justify-between gap-4"><span>{row.label}</span><strong>{row.units}</strong></div>
            <div aria-hidden className="h-1 bg-forest/10"><div className="h-full bg-forest" style={{ width: row.units / maxUnits * 100 + "%" }} /></div>
          </li>)}</ol>
        </section>
      </div>
    </>}
  </>;
}
