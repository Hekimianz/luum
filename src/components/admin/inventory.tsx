import Link from "next/link";
import { filament } from "@/features/catalog/materials";
import { colorName, grams, operations } from "@/features/admin/studio";
import type { Studio } from "@/features/admin/load-studio";
import { AdminForm } from "./form";
import { BalanceList, TonePicker } from "./shared";

function MovementFields() {
  return (
    <>
      <label>Gramos<input type="number" name="grams" required min={1} /></label>
      <label>Motivo o referencia<input name="note" maxLength={240} required /></label>
    </>
  );
}

function RecordMovement({ batches }: Pick<Studio, "batches">) {
  return (
    <section className="studio-paper">
      <h2>Registrar movimiento</h2>
      <details open={!batches.length}>
        <summary>Entrada de filamento</summary>
        <p className="studio-hint">Registra el peso real sin carrete. Reutiliza el mismo tono y lote para sumar una entrada.</p>
        <AdminForm movement reset label="Registrar entrada">
          <input type="hidden" name="kind" value="receive" />
          <div className="studio-fields">
            <TonePicker />
            <label>Lote<input name="lot" maxLength={80} required /></label>
            <MovementFields />
          </div>
        </AdminForm>
      </details>
      {batches.length > 0 && (
        <details>
          <summary>Consumo, merma o reserva</summary>
          <AdminForm movement reset label="Registrar movimiento">
            <label>Lote disponible
              <select name="batch" defaultValue="" required>
                <option value="" disabled>Selecciona un lote</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id} disabled={!batch.available_grams}>
                    {colorName(batch.color_id)} · {batch.lot} · {grams(batch.available_grams ?? 0)}
                  </option>
                ))}
              </select>
            </label>
            <div className="studio-fields">
              <label>Movimiento
                <select name="kind" required defaultValue="">
                  <option value="" disabled>Elige una acción</option>
                  <option value="consume">Consumo</option>
                  <option value="waste">Merma</option>
                  <option value="reserve">Reserva</option>
                </select>
              </label>
              <MovementFields />
            </div>
          </AdminForm>
        </details>
      )}
    </section>
  );
}

const dates = new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" });

export function Inventory({ studio, page, userId }: { studio: Studio; page: number; userId: string }) {
  const { batches, movements, reservations } = studio;
  const batchNames = new Map(batches.map((batch) => [batch.id, colorName(batch.color_id) + " · " + batch.lot]));
  return (
    <>
      <div className="studio-heading">
        <h1>Materiales</h1>
        <p>{filament.manufacturer} · {filament.finish} {filament.material} · {filament.diameterMm} mm</p>
      </div>
      <div className="studio-columns">
        <section>
          <div className="studio-subhead"><h2>Por tono</h2></div>
          <BalanceList batches={batches} />
          {!batches.length && <p className="studio-hint">Aún no hay entradas. Registra el primer lote para iniciar el inventario.</p>}
        </section>
        <RecordMovement batches={batches} />
      </div>
      {!!batches.length && (
        <section className="mt-10">
          <div className="studio-subhead"><h2>Lotes</h2><span>{batches.length}</span></div>
          <p className="studio-note">Las reservas de pedidos se gestionan desde Producción y se incluyen en el total reservado.</p>
          <ul className="divide-y divide-forest/15">
            {batches.map((batch) => (
              <li key={batch.id} className="flex flex-wrap justify-between gap-x-8 gap-y-2 py-4 tabular-nums">
                <strong className="font-semibold">{batchNames.get(batch.id)}</strong>
                <span>{grams(batch.physical_grams)} físicos · {grams(batch.reserved_grams)} reservados · {grams(batch.available_grams ?? 0)} disponibles</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!!reservations.length && (
        <section className="mt-10">
          <div className="studio-subhead"><h2>Reservas manuales</h2><span>{reservations.length}</span></div>
          {reservations.map((reservation) => (
            <details key={reservation.id}>
              <summary>{batchNames.get(reservation.batch_id)} · {grams(reservation.grams)}<span>{reservation.note}</span></summary>
              <AdminForm movement label="Aplicar a la reserva">
                <input type="hidden" name="reservation" value={reservation.id} />
                <div className="studio-fields">
                  <label>Acción
                    <select name="kind" required defaultValue="">
                      <option value="" disabled>Elige una acción</option>
                      <option value="release">Liberar {grams(reservation.grams)}</option>
                      <option value="use_reserved">Consumir {grams(reservation.grams)}</option>
                    </select>
                  </label>
                  <label>Motivo o referencia<input name="note" maxLength={240} required /></label>
                </div>
              </AdminForm>
            </details>
          ))}
        </section>
      )}
      <section className="mt-10" id="historial">
        <div className="studio-subhead"><h2>Historial</h2><span>Hora de CDMX</span></div>
        {!movements.length && <p className="py-4">Sin movimientos en esta página.</p>}
        <ol className="divide-y divide-forest/15">
          {movements.map((entry) => (
            <li key={entry.id} className="grid gap-x-5 gap-y-2 py-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
              <strong className="font-semibold">{operations[entry.operation]} · {grams(entry.grams)}</strong>
              <span>{batchNames.get(entry.batch_id)}</span>
              <span>{entry.note}</span>
              <span className="studio-note">{dates.format(new Date(entry.created_at))} · {entry.actor_name ?? "Admin " + entry.actor_id.slice(0, 8)}{entry.actor_id === userId && " (tú)"}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex gap-6">
          {page > 0 && <Link className="studio-link" href={`?seccion=materiales&pagina=${page - 1}#historial`}>Más recientes</Link>}
          {studio.hasMore && <Link className="studio-link" href={`?seccion=materiales&pagina=${page + 1}#historial`}>Anteriores</Link>}
        </div>
      </section>
    </>
  );
}
