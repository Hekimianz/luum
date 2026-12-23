import type { Tables } from "@/types/database";
import { formatPrice } from "@/lib/money";
import type { StudioClient } from "@/features/admin/load-studio";
import { availability, localDay } from "@/features/discounts/discount";
import { AdminForm } from "./form";
import { Pagination } from "./orders";
import { pageSize } from "@/features/admin/orders";

function DiscountForm({ rule }: { rule?: Tables<"discounts"> }) {
  return (
    <AdminForm label={rule ? "Guardar cambios" : "Crear código"} reset={!rule}>
      <input type="hidden" name="kind" value="discount" />
      {rule ? <>
        <input type="hidden" name="editing" value="on" />
        <input type="hidden" name="code" value={rule.code} />
      </> : <label>Código<input required name="code" maxLength={40} autoComplete="off" className="uppercase" /></label>}
      <div className="studio-fields">
        <label>Tipo de descuento
          <select name="mode" defaultValue={rule?.kind ?? "percent"}>
            <option value="percent">Porcentaje (%)</option>
            <option value="fixed">Monto fijo (MXN)</option>
          </select>
        </label>
        <label>Valor del descuento<input required inputMode="decimal" name="amount" defaultValue={rule && rule.amount / 100} /></label>
      </div>
      <label>Compra mínima en MXN<input required name="minimum" inputMode="decimal" defaultValue={(rule?.minimum_centavos ?? 0) / 100} /></label>
      <div className="studio-fields">
        <label>Inicio opcional<input type="date" name="start" defaultValue={rule?.starts_on ?? ""} /></label>
        <label>Fin opcional<input type="date" name="end" defaultValue={rule?.ends_on ?? ""} /></label>
      </div>
      <label><input type="checkbox" name="active" defaultChecked={rule?.active} /> Habilitar código</label>
    </AdminForm>
  );
}

export async function Discounts({ client, page }: { client: StudioClient; page: number }) {
  const today = localDay();
  const { data, count } = await client.from("discounts").select("*", { count: "exact" })
    .order("code").range(page * pageSize, (page + 1) * pageSize - 1);
  return <>
    <div className="studio-heading"><h1>Descuentos</h1></div>
    <div className="studio-columns">
      <section>
        <div className="studio-subhead"><h2>Códigos</h2><span>{count ?? "—"}</span></div>
        {!data ? <p role="alert">No pudimos consultar los códigos. Actualiza la página.</p> : <>
          {!data.length && <p className="my-4">Aún no hay códigos en esta página.</p>}
          {data.map((rule) => <details key={rule.code}>
            <summary className="flex-wrap">{rule.code}
              <span>{rule.kind === "fixed" ? formatPrice(rule.amount) : rule.amount / 100 + " %"} · {availability(rule, today)}</span>
            </summary>
            <DiscountForm rule={rule} />
          </details>)}
          <Pagination page={page} count={count ?? 0} href="?seccion=descuentos" />
        </>}
        <p className="studio-hint">Los cambios se aplican a pedidos nuevos. Los pedidos registrados conservan el descuento original.</p>
      </section>
      <section className="studio-paper">
        <h2>Nuevo código</h2>
        <p className="studio-hint">Un código por pedido, solo sobre las macetas. Las dos fechas se incluyen completas en horario de CDMX.</p>
        <DiscountForm />
      </section>
    </div>
  </>;
}
