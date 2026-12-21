import Image, { getImageProps } from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { HomeHeader } from "@/components/storefront/home-header";
import { HomeMain } from "@/components/storefront/home-main";
import { Arrow, ContourLines, Sprig } from "@/components/storefront/illustrations";
import { OrganicDot } from "@/components/storefront/organic-dot";
import { ShapeGallery } from "@/components/storefront/shape-gallery";
import hero from "@/components/storefront/images/hero.webp";
import mobile from "@/components/storefront/images/mobile.webp";
import detail from "@/components/storefront/images/detail.webp";
import roots from "@/components/storefront/images/roots.webp";
import { filament } from "@/features/catalog/materials";
import symbol from "../../assets/logo-symbol.svg";

const heading = "font-serif text-[clamp(2.65rem,5vw,6rem)] leading-[0.98] tracking-[-0.04em]";
const label = "text-[0.68rem] font-semibold tracking-[0.18em] uppercase";
const section = "px-[5vw] py-14 md:py-[6vw]";

function Cover() {
  const options = {
    alt: "Concepto de dos macetas en Arena y Raíz sobre bloques de piedra al sol",
    sizes: "100vw",
    loading: "eager",
    fetchPriority: "high",
  } as const;
  const { props } = getImageProps({ ...options, src: hero });
  const { props: portrait } = getImageProps({ ...options, src: mobile });

  return (
    <section className="relative isolate flex min-h-[170vw] flex-col bg-sand pb-[92vw] md:min-h-[48vw] md:justify-center md:pb-0">
      <picture className="absolute inset-0 -z-10">
        <source media="(max-width: 47.999rem)" srcSet={portrait.srcSet} sizes={portrait.sizes} />
        <img {...props} alt={options.alt} className="size-full object-cover object-bottom md:object-center" />
      </picture>
      <div className="home-intro mx-auto flex flex-col items-center pt-[9vw] text-center md:mx-0 md:items-start md:py-[4vw] md:pl-[6vw] md:text-left">
        <p className={`flex items-center gap-3 ${label}`}>
          <Sprig />
          Ciudad de México
        </p>
        <h1 className="mt-[4vw] font-serif text-[16vw] leading-[0.85] font-medium tracking-[-0.058em] text-[color:color-mix(in_srgb,var(--color-forest)_65%,black)] md:-ml-[0.04em] md:mt-[2vw] md:text-[8.4vw]">
          Diseño con <br /><em>raíces.</em>
        </h1>
        <p className="mt-[5vw] max-w-[21em] text-[clamp(0.875rem,3.85vw,1.25rem)] leading-relaxed text-balance md:mt-[2vw] md:max-w-[30vw] md:text-[clamp(0.875rem,1.25vw,1.5rem)]">
          Macetas de formas orgánicas, diseñadas y hechas bajo pedido en México.
        </p>
        <a
          href="#macetas"
          className="explore-link group mt-[5vw] inline-flex min-h-12 items-center gap-7 bg-forest px-7 text-sm font-medium text-ivory motion-safe:transition-colors md:mt-[2.4vw] lg:min-h-14"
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
      <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto md:min-h-[44vw]">
        <Image
          data-reveal="image"
          src={detail}
          alt="Detalle conceptual de las líneas de impresión en un relieve color Obsidiana"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          placeholder="blur"
        />
      </div>
      <div data-reveal="rise" className={`my-auto ${section} lg:px-[7vw]`}>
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
      <ContourLines className="right-0 w-28 md:right-1/2 md:w-[17vw]" />
      <div className="relative aspect-[4/3] overflow-hidden md:order-last md:aspect-auto md:min-h-[44vw]">
        <Image
          data-reveal="image"
          src={roots}
          alt="Raíces de una higuera sobre la tierra, entre luces y sombras"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          placeholder="blur"
        />
      </div>
      <div data-reveal="rise" className={`my-auto ${section} lg:px-[7vw]`}>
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
        </section>
        <section id="colores" className="mx-[5vw] border-t border-forest/25 py-14 md:grid md:grid-cols-[1fr_1.9fr] md:items-center md:gap-[5vw] md:py-[6vw]">
          <div data-reveal="rise">
            <h2 className={heading}>Los <em>colores</em></h2>
            <p className="mt-5 max-w-sm leading-relaxed text-pretty">
              Del beige cálido de la arena al negro de la obsidiana.
              Cuatro tonos de acabado mate para jugar con la luz de tu espacio.
            </p>
          </div>
          <div data-reveal="rise" className="mt-8 text-center md:mt-0">
            <ul className="grid grid-cols-2 gap-x-[2vw] gap-y-6 sm:grid-cols-4">
              {filament.colors.map((tone) => (
                <li key={tone.id} className="font-serif text-2xl font-medium tracking-tight lg:text-3xl">
                  <OrganicDot tone={tone} large />
                  {tone.name}
                </li>
              ))}
            </ul>
            <p className="mt-7 text-xs leading-relaxed text-balance">Los tonos son aproximados y pueden variar en pantalla.</p>
          </div>
        </section>
        <Studio />
        <BrandStory />
      </HomeMain>
      <footer className="grid grid-cols-[1fr_auto] items-center gap-6 px-[5vw] py-9 md:grid-cols-[1fr_auto_1fr] md:py-12">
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
    </>
  );
}
