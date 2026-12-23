import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PricedBag } from "@/features/checkout/checkout";
import type { previewTotals } from "@/features/checkout/preview";
import { formatPrice } from "@/lib/money";
import { SeedPrint } from "../cart-summary";
import { Arrow, BagIcon, Sprig } from "../illustrations";

function Piece({ piece }: { piece: PricedBag["pieces"][number] }) {
  const [failed, setFailed] = useState(false);
  const { title, image, alt, size, quantity, amount, tone } = piece;
  return (
    <li className="flex items-center gap-4 py-4 sm:gap-5">
      <div className="catalog-photo relative grid size-17 shrink-0 place-items-center overflow-hidden bg-ivory/10 sm:size-21">
        {failed ? <BagIcon /> : (
          <Image
            src={image}
            alt={`${alt} en tono ${tone.name}`}
            fill
            sizes="84px"
            className="object-cover"
            unoptimized={typeof image !== "string" || image.startsWith("http://")}
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <p className="font-serif text-2xl leading-tight tracking-tight sm:text-3xl">{title}</p>
        <p className="mt-1 text-xs text-ivory/90">{[tone.name, size, `Cant. ${quantity}`].filter(Boolean).join(" · ")}</p>
      </div>
      <span className="ml-auto text-sm tabular-nums">{formatPrice(amount)}</span>
    </li>
  );
}

export function Summary({ bag, totals, code, expanded }: {
  bag: PricedBag;
  totals: ReturnType<typeof previewTotals>;
  code: string;
  expanded: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <aside aria-label="Resumen de compra" className="min-w-0 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
      <div className="overflow-hidden bg-forest bg-[url('/luum-paper.svg')] px-5 text-ivory sm:px-8 lg:rounded-tr-[5rem] lg:px-[3cqw]">
        {!expanded && (
          <button type="button" className="flex min-h-15 w-full items-center justify-between gap-2 text-sm focus-visible:outline-ivory lg:hidden"
            aria-expanded={open} aria-controls="pieces" onClick={() => setOpen(!open)}>
            <span className="flex items-center gap-2">
              <span className={open ? "rotate-180" : ""}><Arrow /></span> Tu pedido
            </span>
            <span>{totals ? "Total" : "Subtotal"} · {formatPrice(totals?.total ?? bag.subtotal)}</span>
          </button>
        )}
        <div id="pieces" className={expanded || open ? "" : "hidden lg:block"}>
          <div className={`relative isolate -mx-5 overflow-hidden px-5 py-6 sm:-mx-8 sm:px-8 lg:-mx-[3cqw] lg:px-[3cqw] lg:py-[2.5cqw] ${expanded ? "" : "hidden lg:block"}`}>
            <h2 className="font-serif text-[clamp(2.4rem,4.3cqw,3.8rem)] leading-none tracking-[-0.045em]">Tu <em>pedido</em></h2>
            <SeedPrint drawer={false} />
          </div>
          <ul className="max-h-[max(15rem,36dvh)] divide-y divide-ivory/20 overflow-y-auto border-y border-ivory/30 focus-visible:outline-ivory">
            {bag.pieces.map((piece) => <Piece key={piece.key} piece={piece} />)}
          </ul>
          <div className="grid gap-3 py-5 text-sm tabular-nums" aria-live="polite" aria-atomic>
            <p className="flex justify-between"><span>Subtotal</span> {formatPrice(bag.subtotal)}</p>
            {totals && code && (
              <p className="flex justify-between gap-3"><span className="[overflow-wrap:anywhere]">Descuento · {code}</span> −{formatPrice(totals.discount)}</p>
            )}
            <p className="flex justify-between"><span>Envío</span> {totals ? formatPrice(totals.shipping) : "Por calcular"}</p>
            <p className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-t border-ivory/30 pt-5 font-medium">
              <span className="text-base">Total de prueba</span>
              {totals ? <span className="text-xl sm:text-2xl">{formatPrice(totals.total)} <span className="text-xs">MXN</span></span> : "Pendiente"}
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 pb-4 text-xs">
            <span>Las plantas no están incluidas.</span>
            <Link href="/carrito" className="inline-flex min-h-11 shrink-0 items-center underline underline-offset-4 focus-visible:outline-ivory">
              Editar bolsa
            </Link>
          </div>
        </div>
      </div>
      <div className={`mt-5 items-start gap-3 text-sm leading-relaxed lg:flex ${expanded || open ? "flex" : "hidden"}`}>
        <Sprig />
        <p><strong className="font-semibold">Hechas bajo pedido.</strong> Primero fabricamos tus macetas y después las enviamos. Los plazos de fabricación y entrega están por confirmar.</p>
      </div>
    </aside>
  );
}
