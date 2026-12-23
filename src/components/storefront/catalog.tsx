"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { browse, initialFilters, type Design, type Filters } from "@/features/catalog/catalog";
import { filament } from "@/features/catalog/materials";
import { formatPrice } from "@/lib/money";
import { CatalogGallery } from "./shape-gallery";
import { useCatalogState } from "./catalog-state";
import { shopPreview } from "./studies";

const control = "min-h-11 border-b border-forest/40 bg-transparent text-sm";

export function RetryCatalog() {
  const router = useRouter();
  return (
    <button className="mt-5 py-3 underline underline-offset-4" onClick={() => router.refresh()}>
      Volver a intentar
    </button>
  );
}

function filterOptions(items: Design[]) {
  const variants = items.flatMap((item) => item.options);
  const collections = [...new Set(items.map(({ collection }) => collection).filter(Boolean))];
  const sizes = [...new Set(variants.map(({ size }) => size).filter(Boolean))];
  const prices = [...new Set(variants.flatMap(({ price }) => price === null ? [] : [price]))].sort((a, b) => a - b);

  return { collections, sizes, prices };
}

function FilterPanel({ options, filters, change }: {
  options: ReturnType<typeof filterOptions>;
  filters: Filters;
  change: (patch: Partial<Filters>) => void;
}) {
  const { collections, sizes, prices } = options;
  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-5 border-t border-forest/20 py-4">
      {collections.length > 1 && (
        <select aria-label="Colección" className={control} value={filters.collection}
          onChange={(event) => change({ collection: event.target.value })}>
          <option value="">Todas las colecciones</option>
          {collections.map((name) => <option key={name}>{name}</option>)}
        </select>
      )}
      {sizes.length > 1 && (
        <select aria-label="Tamaño" className={control} value={filters.size}
          onChange={(event) => change({ size: event.target.value })}>
          <option value="">Todos los tamaños</option>
          {sizes.map((size) => <option key={size}>{size}</option>)}
        </select>
      )}
      {prices.length > 1 && (
        <select aria-label="Precio máximo" className={control} value={filters.maxPrice}
          onChange={(event) => change({ maxPrice: event.target.value })}>
          <option value="">Todos los precios</option>
          {prices.map((price) => <option key={price} value={price}>Hasta {formatPrice(price)} MXN</option>)}
        </select>
      )}
    </div>
  );
}

export function Catalog({ designs }: { designs: Design[] }) {
  const preview = designs.length === 0;
  const items = preview ? shopPreview : designs;
  const requestedColor = useSearchParams().get("color");
  const preferredTone = filament.colors.find(({ id }) => id === requestedColor)?.id;
  const options = filterOptions(items);
  const hasFilters = Object.values(options).some((values) => values.length > 1);
  const { compact, setCompact, expanded, setExpanded, filters, setFilters } = useCatalogState();

  // The shop can finish streaming after the browser has tried to follow the fragment.
  useEffect(() => {
    if (window.location.hash === "#macetas" && window.scrollY === 0) {
      document.getElementById("macetas")?.scrollIntoView();
    }
  }, []);

  function change(patch: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  const results = browse(items, filters, preferredTone);
  const count = results.length;
  const active = [filters.collection, filters.size, filters.maxPrice].filter(Boolean).length;
  const reset = () => setFilters(initialFilters);
  const clearFilters = (active > 0 || filters.search) && count > 0 && (
    <button onClick={reset} className="min-h-11 underline underline-offset-4">{active ? "Limpiar filtros" : "Limpiar búsqueda"}</button>
  );

  return (
    <section id="macetas" aria-label="Catálogo" className={`overflow-x-clip px-[5cqw] ${compact ? "pb-12 md:pb-[5cqw]" : "pb-5 md:pb-[2cqw]"}`}>
      <div className="border-b border-forest/30 text-xs min-[380px]:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 py-2 md:gap-x-[2cqw] md:py-3">
          <div className="flex w-full items-center justify-between border-b border-forest/15 pb-2 max-md:mb-2 md:mr-auto md:w-auto md:gap-5 md:border-0 md:pb-0">
            <h2 aria-live="polite" aria-atomic="true" className="text-sm tabular-nums">
              {count} {count === 1 ? "diseño" : "diseños"}
            </h2>
            <div role="group" aria-label="Vista del catálogo" className="flex md:border-l md:border-forest/25 md:pl-4">
              <button aria-label="Vista de lista" title="Vista de lista" aria-pressed={!compact} onClick={() => setCompact(false)}
                className="grid size-11 place-items-center hover:bg-sand/40 aria-pressed:bg-forest aria-pressed:text-ivory motion-safe:transition-colors">
                <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M1 3h4v5H1zM1 12h4v5H1zM8 5.5h11M8 14.5h11" />
                </svg>
              </button>
              <button aria-label="Vista de cuadrícula" title="Vista de cuadrícula" aria-pressed={compact} onClick={() => setCompact(true)}
                className="grid size-11 place-items-center hover:bg-sand/40 aria-pressed:bg-forest aria-pressed:text-ivory motion-safe:transition-colors">
                <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z" />
                </svg>
              </button>
            </div>
          </div>
          <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 md:w-32 md:flex-none lg:w-40">
            <svg aria-hidden width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="8.5" cy="8.5" r="6.5" /><path d="m13 13 5.5 5.5" />
            </svg>
            <input type="search" aria-label="Buscar macetas" placeholder="Buscar"
              value={filters.search} onChange={(event) => change({ search: event.target.value })}
              className="min-h-11 min-w-0 flex-1 text-base placeholder:text-forest/80 max-[380px]:placeholder:text-xs md:text-sm" />
          </label>
          {hasFilters && (
            <button aria-expanded={expanded} aria-controls="filtros" className="flex min-h-11 items-center gap-2 md:border-l md:border-forest/25 md:pl-[2.4cqw]"
              onClick={() => setExpanded(!expanded)}>
              <svg aria-hidden width="21" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
                <path d="M1 6h4m5 0h10M1 14h10m5 0h4" />
                <circle cx="7.5" cy="6" r="2.4" /><circle cx="13.5" cy="14" r="2.4" />
              </svg>
              {expanded ? <>Cerrar<span className="sr-only"> filtros</span></> : "Filtrar"}{!expanded && active > 0 && ` (${active})`}
            </button>
          )}
          <label className="relative flex items-center justify-end">
            <select className="min-h-11 max-w-full cursor-pointer appearance-none bg-transparent pr-6 text-right"
              aria-label="Ordenar por" value={filters.order} onChange={(event) => change({ order: event.target.value })}>
              <option value="">Ordenar por</option>
              <option value="name">Nombre A–Z</option>
              <option value="low">Menor precio</option>
              <option value="high">Mayor precio</option>
            </select>
            <svg aria-hidden width="14" height="9" className="pointer-events-none absolute right-0" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="m1 1 6 6 6-6" />
            </svg>
          </label>
        </div>
        {hasFilters && (
          <div id="filtros" hidden={!expanded}>
            <FilterPanel options={options} filters={filters} change={change} />
          </div>
        )}
        {clearFilters}
      </div>
      {count > 0 ? (
        <CatalogGallery entries={results} compact={compact} />
      ) : (
        <div className="py-12 text-center">
          <h2 className="font-serif text-4xl tracking-tight">No encontramos macetas</h2>
          <p className="mt-3 text-sm">Prueba con otro nombre{hasFilters && " o cambia los filtros"}.</p>
          <button onClick={reset} className="explore-link mt-6 min-h-12 bg-forest px-7 text-sm text-ivory">Ver todas</button>
        </div>
      )}
    </section>
  );
}
