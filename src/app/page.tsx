import Image from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { StudioDialog } from "@/components/storefront/studio-dialog";
import agave from "./agave.webp";

export default function Home() {
  return (
    <main className="grid min-h-svh md:grid-cols-[49%_51%]">
      <div className="flex flex-col justify-between px-[7vw] py-7 md:px-[5vw] md:py-[5.5vh]">
        <header className="flex items-center justify-between gap-3">
          <BrandLogo className="w-[34vw] max-w-48 md:w-[13vw]" />
          <p className="flex items-center gap-2.5 text-[0.61rem] font-semibold tracking-[0.16em] uppercase md:text-[0.68rem]">
            <span aria-hidden className="size-2 rounded-full bg-terracotta" />
            Próximamente
          </p>
        </header>
        <section className="py-14 md:py-20">
          <h1 className="-ml-[0.04em] font-serif text-[clamp(4rem,17.8vw,7rem)] leading-[0.88] tracking-[-0.055em] md:text-[min(8.2vw,16vh)]">
            Diseño con<br />
            <em>raíces.</em>
          </h1>
          <p className="mt-6 max-w-[23em] text-base leading-relaxed text-pretty md:mt-8 lg:text-lg">
            Macetas de formas orgánicas, diseñadas y hechas bajo pedido en México.
          </p>
          <StudioDialog />
        </section>
        <footer className="flex items-center justify-between gap-3 border-t border-forest/25 pt-5 text-xs tracking-wide">
          <span className="flex items-center gap-2">
            <svg aria-hidden width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" strokeWidth="1.3">
              <path d="M14 7c0 4-6 10-6 10S2 11 2 7a6 6 0 1 1 12 0Z" />
              <circle cx="8" cy="7" r="2" />
            </svg>
            Ciudad de México
          </span>
          <span className="text-[0.65rem] tracking-[0.1em]">19°26′ N &nbsp; 99°08′ O</span>
        </footer>
      </div>
      <div className="relative min-h-[43svh] bg-forest md:min-h-svh">
        <Image
          src={agave}
          alt="Hojas de agave en espiral a contraluz"
          fill
          preload
          sizes="(min-width: 768px) 51vw, 100vw"
          className="object-cover object-[center_60%]"
          placeholder="blur"
        />
      </div>
    </main>
  );
}
