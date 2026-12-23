import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Arrow, BagIcon } from "@/components/storefront/illustrations";
import { Checkout } from "@/components/storefront/checkout/checkout";

export const metadata = {
  title: "Finalizar compra — LUUM",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="min-h-dvh bg-[#f6f5ef] bg-[url('/luum-paper.svg')] px-[5vw]">
      <header className="mx-auto grid h-18 max-w-360 grid-cols-[1fr_auto_1fr] items-center border-b border-forest/25 md:h-23">
        <Link href="/carrito" aria-label="Volver a la bolsa" className="group inline-flex min-h-11 items-center gap-2 justify-self-start text-sm">
          <span className="rotate-90 motion-safe:transition-transform group-hover:-translate-x-1"><Arrow /></span>
          <span className="hidden sm:inline">Volver a la bolsa</span>
          <span className="sm:hidden"><BagIcon /></span>
        </Link>
        <Link href="/" aria-label="LUUM, inicio"><BrandLogo className="w-[31vw] max-w-40" /></Link>
        <span className="justify-self-end text-right text-[0.625rem] font-semibold tracking-widest uppercase md:text-xs">
          <span className="hidden sm:inline">Compra de </span>prueba
        </span>
      </header>
      <main className="@container mx-auto flex min-h-[70dvh] max-w-310 flex-col pt-6 pb-16 md:pt-[min(5vw,5rem)]">
        <Checkout />
      </main>
    </div>
  );
}
