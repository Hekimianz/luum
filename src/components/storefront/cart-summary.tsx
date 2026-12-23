import Link from "next/link";
import { useCart } from "@/features/cart/cart-provider";
import { formatPrice } from "@/lib/money";
import { Arrow } from "./illustrations";

// Arrange the seeds at the golden angle, like a sunflower head. A single
// compound path keeps the decorative print out of the interactive DOM.
const seeds = Array.from({ length: 256 }, (_, i) => {
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  const r = Math.sqrt(i + 1) * 6;
  const x = r * Math.cos(angle);
  const y = r * Math.sin(angle);
  const a = angle + 0.72;
  const length = 1.6 + r * 0.028;
  const u = Math.cos(a) * length;
  const v = Math.sin(a) * length;
  const point = (along: number, across: number) =>
    `${(x + along * u - across * v).toFixed(1)} ${(y + along * v + across * u).toFixed(1)}`;
  return `M${point(-1, 0)}Q${point(-0.15, 1.07)} ${point(1, 0)}Q${point(-0.15, -1.07)} ${point(-1, 0)}Z`;
}).join("");

export function SeedPrint({ drawer }: { drawer: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="-102 -102 204 204"
      className={`pointer-events-none absolute -z-10 fill-current ${drawer
        ? "-right-10 -bottom-16 size-36 text-sage/40"
        : "top-1/2 -right-6 aspect-square h-[147%] max-w-[49%] -translate-y-[56%] text-sage/65"}`}
    >
      <path d={seeds} />
    </svg>
  );
}

export function CartSummary({ drawer, subtotal, unavailable, preview }: {
  drawer: boolean;
  subtotal: number | null;
  unavailable: boolean;
  preview: boolean;
}) {
  const { closeBag } = useCart();

  return (
    <section
      aria-label="Resumen de la bolsa"
      className={`relative isolate overflow-hidden bg-forest bg-[url('/luum-paper.svg')] text-ivory ${drawer
        ? "shrink-0 px-5 pt-6 pb-3 sm:px-9"
        : "rounded-tr-[5.5rem] px-(--inset) pb-(--inset) [--inset:clamp(1.75rem,3cqw,4.5rem)]"}`}
    >
      {drawer ? <SeedPrint drawer /> : (
        <div className="relative -mx-(--inset) isolate overflow-hidden p-(--inset)">
          <h2 className="font-serif text-[clamp(2.6rem,4.2cqw,5rem)] leading-none tracking-[-0.045em]">
            Resumen
          </h2>
          <SeedPrint drawer={false} />
        </div>
      )}
      <p aria-live="polite" aria-atomic="true" className={`flex flex-wrap items-baseline justify-between gap-2 ${drawer ? "" : "border-t border-ivory/30 pt-6"}`}>
        <span className="text-sm font-medium">Subtotal</span>
        <span className={`font-medium tracking-tight tabular-nums ${drawer ? "text-xl" : "text-2xl xl:text-3xl"}`}>
          {subtotal !== null ? <>{formatPrice(subtotal)} <span className="text-[0.68rem] font-semibold tracking-[0.12em]">MXN</span></> : "—"}
        </span>
      </p>
      {unavailable && <p className="mt-2 text-xs">El subtotal excluye las piezas no disponibles.</p>}
      {subtotal === null && !unavailable && <p role="alert" className="mt-2 text-xs">Reduce la cantidad para calcular el subtotal.</p>}
      <p className="mt-2 text-xs leading-relaxed opacity-85">
        {preview && "Precios de muestra. "}No incluye envío.
      </p>
      {drawer ? (
        <>
          <Link className="explore-link group mt-5 flex min-h-14 w-full items-center justify-center gap-6 bg-ivory text-sm font-semibold text-forest hover:bg-sand focus-visible:outline-ivory motion-safe:transition-colors" href="/carrito" onNavigate={closeBag}>
            Ver mi bolsa <span className="-rotate-90 motion-safe:transition-transform group-hover:translate-x-1"><Arrow /></span>
          </Link>
          <button onClick={closeBag} className="mt-1 min-h-11 w-full text-sm underline-offset-4 hover:underline focus-visible:outline-ivory">Seguir explorando</button>
        </>
      ) : (
        <div className="mt-8 text-center">
          {unavailable || subtotal === null ? (
            <button disabled aria-describedby="checkout-notice" className="explore-link min-h-14 w-full cursor-not-allowed bg-ivory/75 text-sm font-semibold text-forest">
              Continuar al pago
            </button>
          ) : (
            <Link href="/checkout" aria-describedby="checkout-notice" className="explore-link group flex min-h-14 items-center justify-center gap-6 bg-ivory text-sm font-semibold text-forest hover:bg-sand focus-visible:outline-ivory motion-safe:transition-colors">
              Continuar al pago
              <span className="-rotate-90 motion-safe:transition-transform group-hover:translate-x-1"><Arrow /></span>
            </Link>
          )}
          <p id="checkout-notice" className="mt-4 text-xs">
            {unavailable ? "Quita las piezas no disponibles para continuar." : subtotal !== null && "Compra de prueba sin cargos reales."}
          </p>
        </div>
      )}
    </section>
  );
}
