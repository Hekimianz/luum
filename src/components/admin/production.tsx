import Link from "next/link";
import type { Studio, StudioClient } from "@/features/admin/load-studio";
import { folio, loadQueue, localDate, stages, type Job } from "@/features/admin/orders";
import { colorName, grams } from "@/features/admin/studio";
import { AdminForm } from "./form";
import { LotPicker, Pagination } from "./orders";

function TaskFields({ job, action }: { job: Job; action: string }) {
  return <>
    <input type="hidden" name="task" value={job.id} />
    <input type="hidden" name="version" value={job.version} />
    <input type="hidden" name="kind" value={action} />
  </>;
}

function Result({ job, failed }: { job: Job; failed?: boolean }) {
  return (
    <AdminForm label={failed ? "Guardar falla" : "Aprobar pieza"}>
      <TaskFields job={job} action={failed ? "fail" : "approve"} />
      <div className="studio-fields">
        <label>Tiempo real (min)<input name="minutes" type="number" required min={failed ? 0 : 1} /></label>
        <label>Consumo total (g)<input name="grams" type="number" required min={failed ? 0 : 1} /></label>
      </div>
      {failed ? <>
        <label>Motivo de la falla<input name="reason" required maxLength={240} /></label>
        <p className="studio-note">Todo el consumo de este intento se registrará como merma.</p>
      </> : <>
        <label>Merma incluida en el total (g)<input name="waste" required type="number" min={0} /></label>
        <p className="studio-note">Aprueba solo si la pieza pasó el control de calidad.</p>
      </>}
    </AdminForm>
  );
}

function Piece({ job, batches }: { job: Job; batches: Studio["batches"] }) {
  const item = job.order_items;
  const order = item.orders;
  const lot = batches.find((b) => b.id === job.filament_movements?.batch_id);
  return (
    <details>
      <summary className="flex-wrap">
        <div className="flex flex-1 flex-wrap items-center justify-between gap-3 py-2">
          <div>{item.product_name} · {colorName(item.color_id)} · {item.size_label}
            <p className="studio-note">{folio(order.id)} · Pieza {job.unit} de {item.quantity} · {localDate(job.purchased_at)}</p>
          </div>
          <div>{job.priority && "Prioridad alta · "}{stages[job.state]}</div>
        </div>
      </summary>
      <div className="studio-columns studio-paper">
        <div>
          <h2>{stages[job.state]}</h2>
          <Link href={`?seccion=pedidos&pedido=${order.id}`} className="studio-link">{order.contact} · Ver pedido ↗</Link>
          <p>{item.dimensions} {item.print_minutes && `· ${item.print_minutes} min estimados`}</p>
          {lot && <p>Lote {lot.lot} · {grams(item.filament_grams)} reservados</p>}
          {job.print_attempts.map((attempt, i) => (
            <div className="studio-hint" key={attempt.id}>
              <strong>Intento {i + 1} · {localDate(attempt.started_at)}</strong>
              {attempt.failure_reason && <p>{attempt.failure_reason} · {attempt.actual_minutes} min · {attempt.waste_grams} g de merma</p>}
            </div>
          ))}
          <AdminForm key={job.version} secondary label={job.priority ? "Restablecer prioridad" : "Dar prioridad"}>
            <TaskFields job={job} action={job.priority ? "normalize" : "prioritize"} />
          </AdminForm>
        </div>
        <div key={job.state}>
          {job.state === "queued" && <AdminForm label="Iniciar impresión"><TaskFields job={job} action="start" /></AdminForm>}
          {job.state === "printing" && <AdminForm label="Pasar a control de calidad"><TaskFields job={job} action="inspect" /></AdminForm>}
          {job.state === "inspection" && <Result job={job} />}
          {(job.state === "printing" || job.state === "inspection") && <details className="mt-4">
            <summary>Registrar falla</summary><Result job={job} failed />
          </details>}
          {job.state === "failed" && <AdminForm label="Reservar para reimpresión">
            <TaskFields job={job} action="retry" />
            <LotPicker name="batch" label="Nuevo intento" batches={batches} amount={item.filament_grams} color={item.color_id} />
          </AdminForm>}
        </div>
      </div>
    </details>
  );
}

export async function Production({ client, batches, page }: { client: StudioClient; batches: Studio["batches"]; page: number }) {
  const { data, count } = await loadQueue(client, page);
  return <>
    <div className="studio-heading"><h1>Producción</h1><Link className="studio-link" href="?seccion=pedidos">Ver pedidos ↗</Link></div>
    {!data ? <p role="alert">No pudimos cargar la cola. Actualiza la página.</p> : <>
      <div className="studio-subhead"><h2>Cola de impresión</h2><span>{count} {count === 1 ? "pieza" : "piezas"}</span></div>
      {data.length ? <p className="studio-hint">Primero las piezas prioritarias, después las demás en orden de pago. Abre una pieza para registrar el avance.</p>
        : <p className="py-4">{page ? "No hay más piezas." : "Aquí aparecerán las piezas al confirmar el pago de un pedido."}</p>}
      {data.map((job) => <Piece job={job} batches={batches} key={job.id} />)}
      <Pagination page={page} count={count ?? 0} href="?seccion=produccion" />
    </>}
  </>;
}
