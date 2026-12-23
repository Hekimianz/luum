import Image from "next/image";
import Link from "next/link";
import { StoreFooter } from "@/components/storefront/store-footer";
import { HomeHeader } from "@/components/storefront/home-header";
import { HomeMain } from "@/components/storefront/home-main";
import { Arrow, ContourLines, Sprig } from "@/components/storefront/illustrations";
import { HomeColors } from "@/components/storefront/home-colors";
import { ShapeGallery } from "@/components/storefront/shape-gallery";
import hero from "@/components/storefront/images/hero-daylight.webp";
import wall from "@/components/storefront/images/hero-wall.webp";
import { StudioStudy } from "@/components/storefront/studio-study";
import roots from "@/components/storefront/images/roots.webp";
import symbol from "../../assets/logo-symbol.svg";

const heading = "font-serif text-[clamp(2.65rem,5cqw,6rem)] leading-[0.98] tracking-[-0.04em]";
const label = "text-[0.68rem] font-semibold tracking-[0.18em] uppercase";
const section = "px-[5cqw] py-14 md:py-[6cqw]";

function Cover() {
  return (
    <section className="relative isolate flex min-h-[170cqw] flex-col overflow-hidden bg-sand pb-[92cqw] md:min-h-[46.9cqw] md:justify-center md:pb-0">
      <div className="absolute inset-0 -z-10">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-[62%] bg-cover bg-right-top saturate-[0.72] contrast-[0.94] md:h-full md:w-1/2 md:bg-left-bottom"
          style={{ backgroundImage: `url("${wall.src}")` }}
        />
        <Image
          src={hero}
          alt="Concepto de dos macetas en Arena y Raíz sobre bloques de piedra al sol"
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="cover-photo absolute right-0 bottom-0 h-auto w-full md:h-full md:w-[56.3%] md:object-cover md:object-right"
        />
      </div>
      <div className="home-intro mx-auto flex flex-col items-center pt-[9cqw] text-center md:mx-0 md:items-start md:py-[min(4cqw,4rem)] md:pl-[6cqw] md:text-left">
        <p className={`flex items-center gap-3 ${label}`}>
          <Sprig />
          Ciudad de México
        </p>
        <h1 className="mt-[4cqw] font-serif text-[16cqw] leading-[0.85] font-medium tracking-[-0.058em] text-[color:color-mix(in_srgb,var(--color-forest)_65%,black)] md:-ml-[0.04em] md:mt-[2cqw] md:text-[min(8.4cqw,11rem)]">
          Diseño con <br /><em>raíces.</em>
        </h1>
        <p className="mt-[5cqw] max-w-[21em] text-[clamp(0.875rem,3.85cqw,1.25rem)] leading-relaxed text-balance md:mt-[2cqw] md:max-w-[30cqw] md:text-[clamp(0.875rem,1.25cqw,1.5rem)]">
          Macetas de formas orgánicas, diseñadas y hechas bajo pedido en México.
        </p>
        <a
          href="#macetas"
          className="explore-link group mt-[5cqw] inline-flex min-h-12 items-center gap-7 bg-forest px-7 text-sm font-medium text-ivory motion-safe:transition-colors md:mt-[2.4cqw] lg:min-h-14"
        >
          Explorar macetas
          <span className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1">
            <Arrow />
          </span>
        </a>
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section id="estudio" className="grid bg-forest text-ivory md:grid-cols-2">
      <StudioStudy />
      <div data-reveal="rise" className={`my-auto ${section} pt-6 md:pt-[6cqw] lg:pl-[5cqw] lg:pr-[7cqw]`}>
        <p className={`flex items-center gap-3 ${label}`}>
          <span aria-hidden className="h-px w-10 bg-sand" />
          El estudio
        </p>
        <h2 className={`mt-5 ${heading}`}>Capa por <em>capa.</em></h2>
        <p className="mt-6 max-w-lg leading-relaxed text-pretty lg:text-lg">
          Somos LUUM, un estudio independiente de la Ciudad de México.
          Al dibujar una maceta nos fijamos en cómo se enrolla una hoja
          o en la sombra que deja un pliegue sobre otro.
        </p>
        <div className="mt-9 max-w-lg border-b border-ivory/35">
          {[
            ["¿Cómo se forma la textura?", "Imprimimos en 3D con un filamento de PLA de acabado mate. Cada vuelta deposita una línea fina de material sobre la anterior. De cerca se puede seguir el trazo alrededor de la pieza."],
            ["¿Qué significa bajo pedido?", "Empezamos a hacer tu maceta cuando recibimos tu pedido. El tiempo de fabricación depende del diseño y el tamaño de la pieza."],
            ["¿Cuándo podré comprar?", "Estamos preparando la primera colección. Las imágenes son conceptuales y los diseños todavía pueden cambiar. Abriremos la tienda para la Ciudad de México y su zona metropolitana."],
          ].map(([question, answer]) => (
            <details key={question} className="group border-t border-ivory/35">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium focus-visible:outline-ivory [&::-webkit-details-marker]:hidden">
                {question}
                <svg aria-hidden width="18" height="18" stroke="currentColor" strokeWidth="1.4" className="shrink-0 text-sand">
                  <path d="M1 9h16" />
                  <path d="M9 1v16" className="origin-center group-open:rotate-90 motion-safe:transition-transform motion-safe:duration-300" />
                </svg>
              </summary>
              <p className="pb-6 leading-relaxed text-pretty">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrandStory() {
  return (
    <section id="nombre" aria-labelledby="nombre-titulo" className="relative grid bg-sand/35 md:grid-cols-2">
      <ContourLines className="right-0 w-28 md:right-1/2 md:w-[17cqw]" />
      <div className="relative aspect-[4/3] overflow-hidden md:order-last md:aspect-auto md:min-h-[44cqw]">
        <Image
          data-reveal="image"
          src={roots}
          alt="Raíces de una higuera sobre la tierra, entre luces y sombras"
          fill
          unoptimized
          className="object-cover"
          placeholder="blur"
        />
      </div>
      <div data-reveal="rise" className={`my-auto ${section} lg:px-[7cqw]`}>
        <div className="flex items-center gap-4">
          <Image src={symbol} alt="" width={344} height={268} unoptimized className="h-auto w-12" />
          <span aria-hidden className="h-px w-10 bg-forest/45" />
          <p className={label}>El nombre</p>
        </div>
        <h2 id="nombre-titulo" className={`mt-6 text-balance ${heading}`}>
          La <em>tierra</em> en nuestro nombre
        </h2>
        <div className="mt-6 max-w-lg space-y-5 leading-relaxed text-pretty lg:text-lg">
          <p className="font-serif text-2xl leading-[1.14] font-medium tracking-tight text-balance lg:text-[1.7rem]">
            LUUM toma su nombre de <i lang="yua">lu’um</i>, la palabra maya yucateca para tierra.
          </p>
          <p>
            La tierra es origen, refugio y posibilidad. En ella, las raíces
            encuentran su lugar y, en sus formas, relieves y texturas,
            encontramos la inspiración para crear cada una de nuestras piezas.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HomeHeader />
      <HomeMain>
        <Cover />
        <section id="macetas" className={section}>
          <div data-reveal="rise" className="mb-8 flex flex-col gap-4 md:mb-11 md:flex-row md:items-end md:justify-between">
            <h2 className={heading}>Estudios de <em>forma</em></h2>
            <p className="max-w-xs text-sm leading-relaxed text-pretty md:pb-1 lg:max-w-sm lg:text-base">
              Tres conceptos para nuestra primera colección. Explora la inspiración detrás de cada pieza.
            </p>
          </div>
          <ShapeGallery />
          <div data-reveal="rise" className="mt-10 text-center">
            <Link href="/tienda" className="explore-link group inline-flex min-h-12 items-center gap-6 bg-forest px-7 text-sm font-medium text-ivory motion-safe:transition-colors">
              Ver tienda
              <span className="-rotate-90 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"><Arrow /></span>
            </Link>
          </div>
        </section>
        <HomeColors />
        <Studio />
        <BrandStory />
      </HomeMain>
      <StoreFooter />
    </>
  );
}
