import Image, { getImageProps } from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { HomeHeader } from "@/components/storefront/home-header";
import { ShapeGallery } from "@/components/storefront/shape-gallery";
import hero from "@/components/storefront/images/hero.webp";
import mobile from "@/components/storefront/images/mobile.webp";
import detail from "@/components/storefront/images/detail.webp";
import { filament } from "@/features/catalog/materials";
import symbol from "../../assets/logo-symbol.svg";

const heading = "font-serif text-[clamp(2.9rem,5vw,6rem)] leading-none tracking-[-0.045em]";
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
      <div className="mx-auto flex flex-col items-center pt-[9vw] text-center md:mx-0 md:items-start md:py-[4vw] md:pl-[6vw] md:text-left">
        <p className={`flex items-center gap-3 ${label}`}>
          <span aria-hidden className="hidden h-px w-10 bg-forest md:block" />
          Ciudad de México
        </p>
        <h1 className="mt-[4vw] font-serif text-[16vw] leading-[0.85] tracking-[-0.058em] md:-ml-[0.04em] md:mt-[2vw] md:text-[8.4vw]">
          Diseño con <br /><em>raíces.</em>
        </h1>
        <p className="mt-[5vw] max-w-[21em] text-[clamp(0.875rem,3.85vw,1.25rem)] leading-relaxed text-balance md:mt-[2vw] md:max-w-[30vw] md:text-[clamp(0.875rem,1.25vw,1.5rem)]">
          Macetas de formas orgánicas, diseñadas y hechas bajo pedido en México.
        </p>
        <a
          href="#macetas"
          className="group mt-[5vw] inline-flex min-h-12 items-center gap-7 bg-forest px-6 text-sm font-medium text-ivory hover:bg-forest/90 motion-safe:transition-colors md:mt-[2.4vw] lg:min-h-14"
        >
          Explorar macetas
          <svg aria-hidden width="18" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1">
            <path d="M9 1v17m-7-7 7 7 7-7" />
          </svg>
        </a>
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section id="estudio" className="grid bg-forest text-ivory md:grid-cols-2">
      <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[44vw]">
        <Image
          src={detail}
          alt="Detalle conceptual de las líneas de impresión en un relieve color Obsidiana"
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          placeholder="blur"
        />
      </div>
      <div className={`my-auto ${section} lg:px-[7vw]`}>
        <p className={label}>El estudio</p>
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
                <span aria-hidden className="text-2xl font-light group-open:rotate-45 motion-safe:transition-transform">+</span>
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
    <section id="nombre" aria-labelledby="nombre-titulo" className={`bg-sand/35 text-center ${section}`}>
      <Image src={symbol} alt="" width={344} height={268} unoptimized className="mx-auto h-auto w-20 md:w-24" />
      <h2 id="nombre-titulo" className={`mx-auto mt-7 text-balance ${heading}`}>
        La <em>tierra</em> en nuestro nombre
      </h2>
      <div className="mx-auto mt-6 max-w-xl space-y-4 leading-relaxed text-pretty lg:text-lg">
        <p className="text-balance">
          LUUM viene de <i lang="yua">lu’um</i>, que significa «tierra» en maya yucateco.
        </p>
        <p>
          Al cambiar una planta de maceta, a veces descubres que las raíces
          han dibujado en la tierra la silueta de la pieza. En nuestro símbolo,
          ese trazo continúa hasta convertirse en las ramas de un árbol.
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HomeHeader />
      <main>
        <Cover />
        <section id="macetas" className={section}>
          <div className="mb-8 flex flex-col gap-4 md:mb-11 md:flex-row md:items-end md:justify-between">
            <h2 className={heading}>Estudios de <em>forma</em></h2>
            <p className="max-w-xs text-sm leading-relaxed text-pretty md:pb-1">
              Tres conceptos para nuestra primera colección. Explora la inspiración detrás de cada pieza.
            </p>
          </div>
          <ShapeGallery />
        </section>
        <section id="colores" className="mx-[5vw] border-t border-forest/30 py-14 md:grid md:grid-cols-[1fr_1.75fr] md:gap-[5vw] md:py-[6vw]">
          <div>
            <h2 className={heading}>Los <em>colores</em></h2>
            <p className="mt-5 max-w-sm leading-relaxed text-pretty">
              Del beige cálido de la arena al negro de la obsidiana.
              Cuatro tonos de acabado mate para jugar con la luz de tu espacio.
            </p>
          </div>
          <div className="mt-8 md:mt-0">
            <ul className="grid grid-cols-2 gap-y-5 sm:grid-cols-4">
              {filament.colors.map(({ id, name, swatch }) => (
                <li key={id} className="text-sm font-medium">
                  <span aria-hidden className="mb-3 block aspect-[5/3] md:aspect-square" style={{ backgroundColor: swatch }} />
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs leading-relaxed">Los tonos son aproximados y pueden variar en pantalla.</p>
          </div>
        </section>
        <Studio />
        <BrandStory />
      </main>
      <footer className="flex flex-wrap items-center justify-between gap-5 px-[5vw] py-10">
        <BrandLogo className="w-32" />
        <p className="order-last text-xs tracking-wide md:order-none">Ciudad de México &nbsp; · &nbsp; 19°26′ N &nbsp; 99°08′ O</p>
        <a href="#inicio" className="flex min-h-11 items-center gap-3 text-sm underline-offset-4 hover:underline">
          Volver arriba <span aria-hidden>↑</span>
        </a>
      </footer>
    </>
  );
}
