"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Design } from "@/features/catalog/catalog";
import { lineKey, publishedIds, resolveCart, type CartItem, type CartLine } from "@/features/cart/cart";
import { useCart } from "@/features/cart/cart-provider";
import { loadCartProducts } from "@/features/cart/load-products";
import { Arrow, Sprig } from "./illustrations";
import { CartRow } from "./cart-item";
import { CartSummary } from "./cart-summary";
import { EmptyCart } from "./empty-cart";
import { shopPreview } from "./studies";

export function PieceCount() {
  const { count, ready } = useCart();
  return ready && count > 0 ? (
    <span className="flex items-center gap-2 text-xs font-medium tabular-nums">
      <span aria-hidden className="h-px w-5 bg-forest/40" />
      {count} {count === 1 ? "pieza" : "piezas"}
    </span>
  ) : null;
}

function CartHeading() {
  return (
    <div className="home-intro flex flex-wrap items-baseline justify-between gap-x-5 border-b border-forest/30 pt-2 pb-5 md:pb-[2.5cqw]">
      <div className="flex items-baseline gap-4 md:gap-6">
        <h1 className="font-serif text-[clamp(3.5rem,9cqw,9rem)] leading-[0.96] tracking-[-0.055em]">
          Tu <em>bolsa</em>
        </h1>
        <PieceCount />
      </div>
      <Link href="/tienda" className="group hidden min-h-11 items-center gap-4 text-sm sm:inline-flex">
        <span className="border-b border-forest/50 pb-0.5 group-hover:border-forest">Seguir explorando</span>
        <span className="-rotate-90 motion-safe:transition-transform group-hover:translate-x-1"><Arrow /></span>
      </Link>
    </div>
  );
}

type CartListProps = {
  drawer: boolean;
  onRemove: (item: CartItem, position: number) => void;
};

function ResolvedCart({ drawer, catalog, onRemove }: CartListProps & { catalog: Design[] }) {
  const { lines } = useCart();
  const { items, subtotal, unavailable } = resolveCart(lines, [...shopPreview, ...catalog]);
  const preview = items.some(({ design }) => design && shopPreview.includes(design));
  const summary = (
    <CartSummary
      drawer={drawer}
      subtotal={items.some((item) => item.amount !== null) ? subtotal : null}
      unavailable={unavailable}
      preview={preview}
    />
  );

  return (
    <div className={drawer
      ? "flex min-h-0 flex-1 flex-col"
      : "grid items-start gap-7 pb-9 lg:grid-cols-[1.52fr_1fr] lg:gap-[6cqw] lg:pb-[5cqw]"}>
      <div className={drawer ? "min-h-32 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-9" : ""}>
        <ul aria-label="Macetas en la bolsa" className="@container divide-y divide-forest/20 border-b border-forest/20">
          {items.map((item, index) => (
            <CartRow key={item.key} item={item} onRemove={() => onRemove(item, index)} />
          ))}
        </ul>
      </div>
      {drawer ? summary : (
        <div className="lg:sticky lg:top-7 lg:mt-[clamp(2rem,2.8cqw,4.5rem)]">
          {summary}
          <p className="mt-6 flex items-start gap-3 text-sm leading-relaxed text-pretty sm:gap-4">
            <span className="mt-1 shrink-0"><Sprig /></span>
            <span>
              <strong className="block font-semibold">Hechas bajo pedido</strong>
              Imprimimos cada maceta en nuestro estudio de la Ciudad de México.
            </span>
          </p>
          <Link href="/tienda" className="mt-6 inline-flex min-h-11 items-center gap-3 text-sm sm:hidden">
            <span className="rotate-90"><Arrow /></span> Seguir explorando
          </Link>
        </div>
      )}
    </div>
  );
}

function CartLoading() {
  return <p role="status" className="m-auto py-16 text-center font-serif text-3xl">Cargando tu bolsa…</p>;
}

function PublishedCart({ ids, ...props }: CartListProps & { ids: string }) {
  const [catalog, setCatalog] = useState<Design[] | null>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadCartProducts(ids.split(","))
      .then((data) => { if (active) setCatalog(data); })
      .catch(() => { if (active) setCatalog(null); });
    return () => { active = false; };
  }, [ids, attempt]);

  if (catalog === undefined) return <CartLoading />;
  if (!catalog) {
    return (
      <div className="m-auto px-5 py-12 text-center">
        <p role="alert">No pudimos consultar los precios. Tu bolsa sigue guardada.</p>
        <button className="min-h-11 underline" onClick={() => { setCatalog(undefined); setAttempt(attempt + 1); }}>
          Volver a intentar
        </button>
      </div>
    );
  }
  return <ResolvedCart {...props} catalog={catalog} />;
}

type Removal = { line: CartLine; position: number; label: string };

export function CartContents({ drawer = false }: { drawer?: boolean }) {
  const { ready, lines, temporary, changeQuantity, restore } = useCart();
  const [removed, setRemoved] = useState<Removal>();
  if (!ready) return <CartLoading />;
  const ids = publishedIds(lines).join(",");

  function remove(item: CartItem, position: number) {
    const label = [item.design?.title ?? "Maceta", item.tone?.name, item.line.size].filter(Boolean).join(" · ");
    setRemoved({ line: item.line, position, label });
    changeQuantity(item.key, 0);
  }

  return (
    <>
      {temporary && <p role="status" className="p-3 text-center text-xs">Tu navegador solo permite guardar esta bolsa durante la visita.</p>}
      {!drawer && lines.length > 0 && <CartHeading />}
      {removed && !lines.some((line) => lineKey(line) === lineKey(removed.line)) && (
        <div className="flex shrink-0 items-center justify-between gap-2 bg-sage/20 px-4 text-xs sm:px-7 sm:text-sm">
          <p role="status">Quitaste {removed.label}</p>
          <button
            className="min-h-11 shrink-0 font-semibold underline underline-offset-4"
            onClick={() => { restore(removed.line, removed.position); setRemoved(undefined); }}
          >
            Deshacer
          </button>
        </div>
      )}
      {!lines.length ? <EmptyCart drawer={drawer} /> : ids
        ? <PublishedCart key={ids} drawer={drawer} ids={ids} onRemove={remove} />
        : <ResolvedCart drawer={drawer} catalog={[]} onRemove={remove} />}
    </>
  );
}
