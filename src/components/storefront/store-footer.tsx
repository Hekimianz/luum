import { BrandLogo } from "@/components/brand-logo";
import { Arrow } from "./illustrations";

export function StoreFooter() {
  return (
    <footer className="store-width grid grid-cols-[1fr_auto] items-center gap-6 px-[min(5vw,122px)] py-9 md:grid-cols-[1fr_auto_1fr] md:py-12">
      <BrandLogo className="w-32" />
      <p className="order-last col-span-2 flex items-center justify-between gap-2 border-t border-forest/20 pt-5 text-xs tracking-wide md:order-none md:col-span-1 md:gap-4 md:border-0 md:pt-0">
        Ciudad de México
        <span aria-hidden className="hidden h-px w-7 bg-forest/40 md:block" />
        <span className="tabular-nums">19°26′ N &nbsp; 99°08′ O</span>
      </p>
      <a href="#inicio" className="group flex min-h-11 items-center justify-self-end gap-3 text-sm">
        Volver arriba
        <span className="organic-control grid size-11 rotate-180 place-items-center border border-forest/45 group-hover:bg-forest group-hover:text-ivory motion-safe:transition-colors">
          <Arrow />
        </span>
      </a>
    </footer>
  );
}
