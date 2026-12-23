import Link from "next/link";
import { filament } from "@/features/catalog/materials";
import { OrganicDot } from "@/components/storefront/organic-dot";
import { balances, grams } from "@/features/admin/studio";
import type { Studio } from "@/features/admin/load-studio";

export function TonePicker({ selected }: { selected?: string }) {
  return (
    <label>Tono
      <select name="color" required defaultValue={selected ?? ""}>
        <option disabled value="">Elige un tono</option>
        {filament.colors.map((tone) => <option key={tone.id} value={tone.id}>{tone.name}</option>)}
      </select>
    </label>
  );
}

export function BalanceList({ batches }: Pick<Studio, "batches">) {
  return (
    <ul aria-label="Inventario por tono" className="divide-y divide-forest/15">
      {balances(batches).map(({ tone, available, reserved, physical, lots }) => (
        <li key={tone.id} className="grid min-h-19 grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] items-center gap-2 py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="[&_svg]:size-7 sm:[&_svg]:size-9"><OrganicDot tone={tone} /></span>
            <div><strong className="font-semibold">{tone.name}</strong>
              <p className="studio-note">{tone.manufacturerName} · {lots} {lots === 1 ? "lote" : "lotes"}</p>
            </div>
          </div>
          <div className="text-right tabular-nums">
            <strong className="font-semibold">{grams(available)} disponibles</strong>
            <p className="studio-note">{grams(physical)} físicos · {grams(reserved)} reservados</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ProductList({ products }: Pick<Studio, "products">) {
  return (
    <ul className="divide-y divide-forest/15">
      {products.map((item) => (
        <li key={item.id}>
          <Link href={`?seccion=productos&producto=${item.id}`}
            className="group flex min-h-19 flex-wrap items-center justify-between gap-x-3 py-3 hover:bg-sage/10">
            <div>
              <strong className="font-semibold group-hover:underline">{item.name}</strong>
              <p className="studio-note">{item.collection?.name} · {item.product_variants.length} variantes</p>
            </div>
            <span className="flex items-center gap-3 text-xs">{item.status} <span aria-hidden>↗</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function EmptyProducts({ collections }: Pick<Studio, "collections">) {
  return (
    <div className="bg-sand/20 p-6 sm:p-8">
      <h3 className="font-serif text-3xl leading-tight tracking-tight">Tu primera maceta</h3>
      <p className="mt-3 max-w-sm text-sm leading-relaxed">
        {collections.length ? "Agrega un diseño y configura sus tamaños, tonos y fotos." :
          "Crea una colección para organizar los diseños. Puedes preparar el catálogo en borrador antes de publicarlo."}
      </p>
      <Link className="studio-link mt-3" href={collections.length ? "?seccion=productos&producto=nuevo" : "?seccion=colecciones"}>
        {collections.length ? "Crear producto" : "Crear colección"}
      </Link>
    </div>
  );
}
