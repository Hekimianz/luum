"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { filament } from "@/features/catalog/materials";
import { browse, initialFilters, productLink, type Option } from "@/features/catalog/catalog";
import { formatPrice } from "@/lib/money";
import { concepts } from "./studies";
import { useCatalogState } from "./catalog-state";
import { ReliefPattern } from "./relief-pattern";
import { OrganicDot } from "./organic-dot";
import { Arrow, ContourLines } from "./illustrations";

export function ShapeGallery() {
  const entries = browse(concepts, initialFilters);
  return (
    <ul className="grid gap-9 md:grid-cols-3 md:gap-[2cqw]">
      {entries.map((entry) => <ShapeCard key={entry.id} entry={entry} />)}
    </ul>
  );
}

type Entry = ReturnType<typeof browse>[number];

export function CatalogGallery({ entries, compact }: { entries: Entry[]; compact: boolean }) {
  const { tones, setTones } = useCatalogState();
  return (
    <ul className={compact
      ? "grid grid-cols-2 gap-x-[4vw] gap-y-9 pt-6 md:grid-cols-3 md:gap-[2cqw] md:pt-[2cqw]"
      : "divide-y divide-forest/25"}>
      {entries.map((entry, index) => (
        <ShapeCard
          key={entry.id}
          entry={entry}
          layout={compact ? "grid" : "list"}
          index={index}
          catalogTone={tones[entry.id]}
          onToneChange={(tone) => setTones((current) => ({ ...current, [entry.id]: tone }))}
        />
      ))}
    </ul>
  );
}

function ProductPrice({ centavos, from = false }: { centavos: number; from?: boolean }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 text-base font-medium tracking-tight tabular-nums lg:text-xl">
      {from && <span className="text-xs">Desde</span>}
      {formatPrice(centavos)}
      <span className="text-[0.65rem] font-semibold tracking-[0.12em]">MXN</span>
    </span>
  );
}

function ShapeCard({ entry, layout = "home", index = 0, catalogTone, onToneChange }: {
  entry: Entry;
  layout?: "home" | "list" | "grid";
  index?: number;
  catalogTone?: Option["tone"]["id"];
  onToneChange?: (tone: Option["tone"]["id"]) => void;
}) {
  const reduceMotion = useReducedMotion();
  const { title, note, collection, options, first } = entry;
  const [selection, setSelection] = useState<Option["tone"]["id"]>();
  const colors = filament.colors.filter(({ id }) => options.some(({ tone }) => tone.id === id));
  const selected = options.find((option) => option.tone.id === (catalogTone ?? selection)) ?? first;
  const { tone, image, alt } = selected;
  const variants = options.filter((option) => option.tone.id === tone.id);
  const swatches = colors.length > 1 && (
    <div role="group" aria-label={`Color de ${title}`} className="-mx-1.5 flex w-fit max-w-full min-w-0">
      {colors.map((color) => (
        <button
          key={color.id}
          aria-label={color.name}
          title={color.name}
          aria-pressed={tone.id === color.id}
          onClick={() => (onToneChange ?? setSelection)(color.id)}
          className="group grid h-11 w-11 min-w-0 place-items-center focus-visible:outline-offset-0"
        >
          <span className="organic-control grid size-8 place-items-center border border-transparent group-hover:border-forest/40 group-aria-pressed:border-forest motion-safe:transition-colors [&_svg]:size-5">
            <OrganicDot tone={color} />
          </span>
        </button>
      ))}
    </div>
  );

  const list = layout === "list";
  return (
    <li data-reveal="rise" className={list
      ? "relative grid items-center gap-5 py-7 md:grid-cols-[49%_1fr] md:gap-[7cqw] md:py-[2.6cqw]"
      : "relative min-w-0"}>
      {layout !== "home" ? (
        <CatalogEntry
          entry={entry}
          selected={selected}
          variants={variants}
          index={index}
          list={list}
          swatches={swatches}
        />
      ) : (
        <Dialog.Root onOpenChange={(open) => {
          if (!open) setSelection(undefined);
        }}>
          <Dialog.Trigger className="group block w-full text-left" aria-label={`Ver detalle de ${title}`}>
            <span className="study-photo relative block aspect-square overflow-hidden md:aspect-[5/6]">
              <Image
                src={first.image}
                unoptimized={typeof first.image !== "string" || first.image.startsWith("http://")}
                alt={`${first.alt} en tono ${first.tone.name}`}
                fill
                sizes="(min-width: 768px) 29vw, 90vw"
                placeholder={typeof first.image === "string" ? "empty" : "blur"}
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-visible:scale-[1.035]"
              />
              <span className="organic-control absolute right-4 bottom-4 grid size-11 place-items-center bg-ivory group-hover:bg-forest group-hover:text-ivory group-focus-visible:bg-forest group-focus-visible:text-ivory motion-safe:transition-colors">
                <svg aria-hidden width="18" height="18" stroke="currentColor" strokeWidth="1.4">
                  <path d="M1 9h16M9 1v16" />
                </svg>
              </span>
            </span>
            <span className="mt-3 flex items-center justify-between gap-1 md:mt-4">
              <span className="font-serif text-4xl tracking-tight">{title}</span>
              <span className="flex items-center gap-2 text-sm"><OrganicDot tone={first.tone} /> {first.tone.name}</span>
            </span>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-20 grid place-items-center overflow-y-auto bg-forest/60 p-4">
              <Dialog.Content asChild>
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative grid w-full max-w-lg items-center bg-ivory md:max-w-5xl md:grid-cols-[55%_1fr]"
                >
                  <Dialog.Close aria-label="Cerrar" className="organic-control absolute top-3 right-3 z-10 grid size-11 place-items-center bg-ivory hover:bg-forest hover:text-ivory motion-safe:transition-colors">
                    <svg aria-hidden width="22" height="22" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 3l16 16M3 19 19 3" />
                    </svg>
                  </Dialog.Close>
                  <Image
                    src={image}
                    width={typeof image === "string" ? 600 : undefined}
                    height={typeof image === "string" ? 750 : undefined}
                    unoptimized={typeof image !== "string" || image.startsWith("http://")}
                    alt={`${alt} en tono ${tone.name}`}
                    sizes="(min-width: 768px) min(55vw, 564px), 100vw"
                    className="aspect-square w-full object-cover md:aspect-[4/5]"
                  />
                  <ContourLines className="right-0 hidden w-[20%] lg:block" />
                  <div className="p-7 md:p-[min(4vw,4rem)]">
                    <p className="flex items-center gap-2.5 text-xs tracking-widest uppercase">
                      <OrganicDot tone={tone} /> {collection ? `${collection} · ${tone.name}` : `Concepto en ${tone.name}`}
                    </p>
                    <Dialog.Title className="mt-3 font-serif text-5xl tracking-tight lg:text-7xl">{title}</Dialog.Title>
                    {swatches && <div className="mt-3">{swatches}</div>}
                    <Dialog.Description className="mt-4 leading-relaxed text-pretty">{note}</Dialog.Description>
                    <Link
                      href={productLink(entry, selected)}
                      className="explore-link group mt-5 inline-flex min-h-12 items-center gap-6 bg-forest px-6 text-sm text-ivory"
                    >
                      Ver producto <span className="-rotate-90"><Arrow /></span>
                    </Link>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Overlay>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </li>
  );
}

function CatalogEntry({ entry, selected, variants, index, list, swatches }: {
  entry: Entry;
  selected: Option;
  variants: Option[];
  index: number;
  list: boolean;
  swatches: React.ReactNode;
}) {
  const { title } = entry;
  const { tone, image, alt, price } = selected;
  const amount = price !== null && (
    <ProductPrice centavos={price} from={variants.some((item) => item.price !== price)} />
  );

  return (
    <>
      <Link
        href={productLink(entry, selected)}
        className="group peer block w-full text-left after:absolute after:inset-0"
        aria-label={`Ver detalle de ${title}`}
      >
        <span className={`catalog-photo relative block overflow-hidden bg-sand/30 ${list ? "aspect-[1.18]" : "aspect-square"}`}>
          <Image
            key={tone.id}
            src={image}
            fill
            unoptimized={typeof image !== "string" || image.startsWith("http://")}
            placeholder={typeof image === "string" ? "empty" : "blur"}
            alt={`${alt} en tono ${tone.name}`}
            sizes={list ? "(min-width: 768px) 45vw, 90vw" : "(min-width: 768px) 29vw, 43vw"}
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035] motion-safe:group-focus-visible:scale-[1.035]"
          />
        </span>
      </Link>
      <div className="pointer-events-none relative isolate peer-hover:[&_.detail-arrow]:translate-x-1 peer-hover:[&_.detail-arrow]:-translate-y-1">
        <ReliefPattern id={entry.id} list={list} />
        <span aria-hidden className={`block text-xs font-semibold tracking-[0.14em] text-neutral-700/35 tabular-nums ${list ? "" : "mt-4"}`}>
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className={list
          ? "mt-3 font-serif text-[clamp(3rem,5.4vw,6.5rem)] leading-none tracking-[-0.045em]"
          : "mt-2 font-serif text-[clamp(2rem,3vw,4rem)] leading-none tracking-[-0.04em]"}>
          {title}
        </h3>
        {list && <p className="mt-2 line-clamp-3 max-w-[72%] text-sm leading-relaxed text-pretty lg:text-base">{entry.summary ?? entry.note}</p>}
        {!list && <div className="mt-2">{amount}</div>}
        <div className={list ? "mt-4 flex flex-wrap items-center gap-x-4 md:mt-[1.6cqw] md:max-w-[80%]" : "mt-2"}>
          {swatches && <div className="pointer-events-auto relative z-1 w-fit max-w-full">{swatches}</div>}
          <span className="flex items-center gap-2 text-sm">
            {!swatches && <OrganicDot tone={tone} />}
            {tone.name}
          </span>
        </div>
        <div className={list
          ? "mt-4 flex max-w-[22rem] flex-wrap items-center justify-between gap-2 md:max-w-[80%] lg:max-w-[min(74%,22rem)] border-t border-forest/20 pt-4 lg:mt-[1.6cqw] lg:pt-[1.6cqw]"
          : "mt-4"}>
          {list && amount}
          <span className="inline-flex items-center gap-3 border-b border-forest/60 pb-1 text-sm md:max-lg:gap-1 md:max-lg:text-xs font-medium">
            Ver detalle
            <svg aria-hidden width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" className="detail-arrow motion-safe:transition-transform">
              <path d="M2 14 14 2M3 2h11v11" />
            </svg>
          </span>
        </div>
      </div>
    </>
  );
}
