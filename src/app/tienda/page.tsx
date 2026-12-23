import Image from "next/image";
import Link from "next/link";
import { HomeHeader } from "@/components/storefront/home-header";
import { HomeMain } from "@/components/storefront/home-main";
import { StoreFooter } from "@/components/storefront/store-footer";
import { Arrow } from "@/components/storefront/illustrations";
import { Catalog, RetryCatalog } from "@/components/storefront/catalog";
import { loadCatalog } from "@/features/catalog/load-catalog";
import plantedTrio from "@/components/storefront/images/studio-trio-planted.webp";

export const metadata = {
  title: "Tienda de macetas — LUUM",
  description: "Explora las macetas de LUUM por forma y color. Diseñadas y hechas bajo pedido en la Ciudad de México.",
};

function ShopHeading({ preview }: { preview: boolean }) {
  return (
    <div className="px-[5cqw] pt-5 pb-7 md:pt-7 md:pb-[3cqw]">
      <nav aria-label="Ruta de navegación" className="flex items-center gap-3 text-xs">
        <Link className="py-2 hover:underline hover:underline-offset-4" href="/">Inicio</Link>
        <span aria-hidden className="text-forest/55">/</span>
        <span aria-current="page" className="font-semibold">Tienda</span>
      </nav>
      <div className="home-intro mt-3 flex flex-col gap-4 md:mt-[1.5cqw] md:flex-row md:items-end md:justify-between">
        <h1 className="-ml-[0.04em] font-serif text-[clamp(3rem,14cqw,6rem)] leading-[0.95] font-medium tracking-[-0.055em] md:text-[7.6cqw]">
          Elige tu <em>maceta</em>
        </h1>
        <p className="max-w-[25em] text-sm leading-relaxed text-pretty md:max-w-[23em] md:pb-[0.4cqw] lg:text-base">
          {preview
            ? "Prueba cada forma en cuatro tonos mate. Esta vista previa incluye imágenes conceptuales y precios de muestra."
            : "Cada diseño se puede hacer en los cuatro tonos mate."}
        </p>
      </div>
    </div>
  );
}

function MadeToOrder() {
  return (
    <section className="grid bg-forest text-ivory md:grid-cols-[58%_42%]">
      <div className="relative aspect-[1.9] overflow-hidden md:aspect-auto md:min-h-[30cqw]">
        <Image
          src={plantedTrio}
          alt="Escena conceptual de Pliegues, Espiral y Anillos con un filodendro, una peperomia y un helecho junto a la ventana"
          fill
          unoptimized
          placeholder="blur"
          className="object-cover object-[75%_center]"
        />
      </div>
      <div data-reveal="rise" className="self-center px-[5cqw] py-10 md:py-[2.5cqw]">
        <h2 className="font-serif text-[2.5rem] md:text-[min(4.15cqw,5rem)] leading-[0.98] tracking-[-0.04em]">
          Hechas <em>bajo pedido.</em>
        </h2>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-pretty md:max-lg:mt-3 lg:text-base">
          Imprimimos tu maceta al recibir tu pedido en nuestro estudio de la Ciudad de México.
        </p>
        <p className="mt-3 text-xs leading-relaxed text-ivory/80">Las plantas no están incluidas.</p>
        <Link href="/contacto" className="group mt-5 inline-flex min-h-11 items-center gap-4 text-sm focus-visible:outline-ivory md:max-lg:mt-2">
          Contáctanos
          <span className="-rotate-90 motion-safe:transition-transform motion-safe:group-hover:translate-x-1">
            <Arrow />
          </span>
        </Link>
      </div>
    </section>
  );
}

export default async function Shop() {
  const designs = await loadCatalog();
  return (
    <>
      <HomeHeader />
      <HomeMain>
        <ShopHeading preview={designs?.length === 0} />
        {designs === null ? (
          <section id="macetas" className="px-[5cqw] py-24 text-center">
            <h2 className="font-serif text-4xl">No pudimos cargar las macetas.</h2>
            <RetryCatalog />
          </section>
        ) : <Catalog designs={designs} />}
        <MadeToOrder />
      </HomeMain>
      <StoreFooter />
    </>
  );
}
