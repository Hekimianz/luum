"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/features/cart/cart-provider";
import { lineFor } from "@/features/cart/cart";
import { filament } from "@/features/catalog/materials";
import { productLink, selectOption, type Design, type Option } from "@/features/catalog/catalog";
import { formatPrice } from "@/lib/money";
import type { GalleryPhoto } from "./editorial-photos";
import { DesignSketch } from "./design-sketch";
import { ProductGallery } from "./product-gallery";
import { OrganicDot } from "./organic-dot";
import { Arrow, BagIcon, Sprig } from "./illustrations";
import { QuantityControl } from "./quantity-control";

function FinishPicker({ design, selected }: { design: Design; selected: Option }) {
  const { size, tone } = selected;
  const sizes = design.options.filter((item) => item.tone.id === tone.id && item.size);
  const colors = filament.colors.filter((color) => design.options.some((item) => item.tone.id === color.id));

  function choose(option?: Option) {
    if (option) window.history.replaceState(null, "", productLink(design, option));
  }

  return (
    <>
      <div role="group" aria-label={`Color de ${design.title}`} className="flex flex-wrap justify-between gap-y-3">
        {colors.map((color) => (
          <button
            key={color.id}
            type="button"
            aria-pressed={tone.id === color.id}
            onClick={() => choose(selectOption(design, color.id, size ?? undefined))}
            className="group grid min-w-[23%] justify-items-center gap-2 text-xs aria-pressed:font-semibold lg:text-sm 2xl:text-base"
          >
            <span className="organic-control grid size-[clamp(3.2rem,5.1cqw,5.5rem)] place-items-center border border-transparent group-hover:border-forest/35 group-aria-pressed:border-forest motion-safe:transition-colors [&_svg]:size-[81%] motion-safe:[&_svg]:transition-transform motion-safe:group-hover:[&_svg]:scale-105">
              <OrganicDot tone={color} />
            </span>
            {color.name}
          </button>
        ))}
      </div>
      {size && (
        <label className="mt-4 flex items-center gap-4 text-sm">
          Tamaño
          <select className="min-h-11 border-b border-forest/40" value={size}
            onChange={(event) => choose(sizes.find((item) => item.size === event.target.value))}>
            {sizes.map((item) => <option key={item.size}>{item.size}</option>)}
          </select>
        </label>
      )}
    </>
  );
}

function Purchase({ design, selected }: { design: Design; selected: Option }) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const total = selected.price !== null ? selected.price * quantity : null;
  return (
    <div className="mt-6 md:mt-[clamp(1.5rem,2.6cqw,3.5rem)]">
      <div className="flex flex-wrap gap-2 lg:gap-4 2xl:[&_[role=group]]:min-w-[8cqw] 2xl:[&_[role=group]_span]:text-lg">
        <QuantityControl label={`${design.title} · ${selected.tone.name}`} quantity={quantity} onChange={setQuantity} />
        <button
          type="button"
          disabled={!cart.ready || !Number.isSafeInteger(total)}
          onClick={(event) => {
            cart.add(lineFor(design, selected, quantity), event.currentTarget);
            setQuantity(1);
          }}
          aria-describedby="opening"
          className="explore-link group flex min-h-13 flex-1 items-center justify-center gap-2 bg-forest px-2 text-sm font-medium whitespace-nowrap text-ivory disabled:cursor-not-allowed disabled:bg-forest/80 motion-safe:transition-colors lg:min-h-15 lg:gap-4 lg:text-base 2xl:min-h-[3.8cqw] 2xl:text-[1cqw]"
        >
          <span className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5"><BagIcon /></span>
          Agregar a la bolsa
        </button>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs 2xl:text-sm">
        <span aria-live="polite" className="font-semibold tabular-nums empty:hidden">
          {quantity > 1 && total !== null && Number.isSafeInteger(total) && `Subtotal ${formatPrice(total)} MXN`}
        </span>
        <span id="opening">Ventas próximamente</span>
      </div>
    </div>
  );
}

export function ProductDetail({ design, preview, editorial }: {
  design: Design;
  preview: boolean;
  editorial: GalleryPhoto[];
}) {
  const query = useSearchParams();
  const requested = query.get("color") ?? undefined;
  const selected = selectOption(design, requested, query.get("talla") ?? undefined);
  if (!selected) return null;
  const { title, summary, note } = design;
  const { price, tone, image, alt } = selected;
  const photos = [
    { image, alt: `${alt} en tono ${tone.name}`, label: `Maceta · ${tone.name}` },
    ...editorial,
    ...(selected.additionalPhotos ?? []).map((item, index) => ({
      ...item, label: `Foto ${index + 2} · ${tone.name}`,
    })),
  ];

  return (
    <article className="home-intro grid items-start gap-6 md:grid-cols-[51%_1fr] md:gap-[6cqw] lg:gap-[7cqw]">
      <ProductGallery key={tone.id} title={title} photos={photos} />
      <div className="min-w-0 md:pt-[0.8cqw]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[0.65rem] font-semibold tracking-[0.15em] uppercase lg:gap-3 lg:text-xs [&_svg]:h-4 lg:[&_svg]:h-5">
              <Sprig /> {design.collection ?? "Hecha bajo pedido"}
            </p>
            <h1 className="-ml-[0.04em] mt-2 font-serif text-[17cqw] leading-[0.95] tracking-[-0.055em] [overflow-wrap:anywhere] md:mt-3 md:text-[8.1cqw]">
              {title}
            </h1>
          </div>
          <DesignSketch id={design.id} className="w-[25%] shrink-0 text-[#946249] [--paper:#f6f5ef]" />
        </div>
        <p className="mt-3 max-w-[42ch] text-[0.94rem] leading-relaxed text-balance lg:mt-[1.3cqw] lg:text-[clamp(1rem,1.24cqw,1.5rem)]">{summary ?? note}</p>
        {price !== null && (
          <p className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1 md:mt-[1.7cqw]" aria-live="polite">
            <span className="text-[clamp(1.5rem,2.05cqw,2.5rem)] leading-tight font-medium tracking-tight tabular-nums">{formatPrice(price)}</span>
            <span className="text-xs font-semibold tracking-wide">MXN</span>
            {preview && <span className="ml-auto text-xs text-forest/80 lg:text-sm">Precio de muestra</span>}
          </p>
        )}
        <div className="mt-5 border-t border-forest/25 pt-5 lg:mt-[2cqw] lg:pt-[2cqw]">
          <FinishPicker design={design} selected={selected} />
            {selected.dimensions && <p className="mt-4 text-sm">Medidas · {selected.dimensions}</p>}
            {selected.manufacturingDays && (
              <p className="mt-3 text-sm">Fabricación estimada · {selected.manufacturingDays} {selected.manufacturingDays === 1 ? "día" : "días"}, más el tiempo de envío.</p>
            )}
          {requested && requested !== tone.id && (
            <p role="status" className="mt-2 text-sm">Ese color no está disponible. Te mostramos {tone.name}.</p>
          )}
        </div>
        <Purchase design={design} selected={selected} />
        <div className="mt-6 divide-y divide-forest/25 border-y border-forest/25 text-sm font-medium lg:mt-[2.2cqw] lg:text-base 2xl:text-[1cqw]">
          {summary && editorial.length >= 2 && (
            <a href="#diseno" className="group flex min-h-14 items-center justify-between lg:min-h-[4.6cqw]">
              Detrás del diseño
              <span className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1"><Arrow /></span>
            </a>
          )}
          <details className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between lg:min-h-[4.6cqw] [&::-webkit-details-marker]:hidden">
              Material y fabricación
              <svg aria-hidden width="20" height="20" stroke="currentColor" strokeWidth="1.3">
                <path d="M2 10h16" />
                <path d="M10 2v16" className="group-open:opacity-0 motion-safe:transition-opacity" />
              </svg>
            </summary>
            <p className="max-w-prose pb-5 font-normal leading-relaxed text-pretty">
              Imprimimos cada maceta bajo pedido en la Ciudad de México con PLA de acabado mate.
              Las líneas finas que recorren la superficie se forman al imprimir capa por capa.
            </p>
          </details>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-forest/80 lg:text-sm">
          {preview && "Imágenes conceptuales. "}La planta no está incluida.
        </p>
      </div>
    </article>
  );
}
