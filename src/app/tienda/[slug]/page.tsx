import { cache } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeHeader } from "@/components/storefront/home-header";
import { HomeMain } from "@/components/storefront/home-main";
import { StoreFooter } from "@/components/storefront/store-footer";
import { Arrow } from "@/components/storefront/illustrations";
import { StoreMessage } from "@/components/storefront/store-message";
import { shopPreview } from "@/components/storefront/studies";
import { editorialPhotos } from "@/components/storefront/editorial-photos";
import { DesignStory } from "@/components/storefront/design-story";
import { OrganicDot } from "@/components/storefront/organic-dot";
import { formatPrice } from "@/lib/money";
import { ProductDetail } from "@/components/storefront/product-detail";
import { loadCatalog } from "@/features/catalog/load-catalog";
import { productSlug, productLink, type Design } from "@/features/catalog/catalog";

type Props = PageProps<"/tienda/[slug]">;

const getProduct = cache(async (slug: string) => {
  const catalog = await loadCatalog();
  if (!catalog) return null;
  const published = catalog.find((item) => productSlug(item) === slug);
  // The home studies keep their own preview URLs, separate from published UUIDs.
  const design = published ?? shopPreview.find((item) => productSlug(item) === slug);
  if (!design || !design.options.length) notFound();
  const related = (published ? catalog : shopPreview)
    .filter((item) => item.id !== design.id)
    .slice(0, 2);
  return { design, preview: !published, related };
});

export async function generateMetadata({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Tienda — LUUM" };
  return {
    title: `Maceta ${product.design.title} — LUUM`,
    description: product.design.summary ?? product.design.note,
    robots: product.preview ? { index: false } : undefined,
  };
}

function Related({ items }: { items: Design[] }) {
  if (!items.length) return null;
  return (
    <section data-reveal="rise" className="grid gap-7 py-12 md:grid-cols-[0.85fr_2fr] md:py-[6cqw]">
      <div>
        <h2 className="font-serif text-5xl leading-[0.94] tracking-[-0.045em] md:text-[5.2cqw]">
          Otras <em>formas</em>
        </h2>
        <Link href="/tienda" className="group mt-3 inline-flex min-h-11 items-center gap-4 text-sm">
          <span className="border-b border-forest/50 pb-1 group-hover:border-forest">Ver toda la tienda</span> <span className="-rotate-90 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"><Arrow /></span>
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-[3cqw]">
        {items.map((item) => {
          const first = item.options[0];
          if (!first) return null;
          return (
            <li key={item.id}>
              <Link className="group block" href={productLink(item, first)}>
                <span className="catalog-photo relative block aspect-square overflow-hidden md:aspect-[1.18]">
                  <Image
                    src={first.image}
                    alt={`${first.alt} en tono ${first.tone.name}`}
                    fill
                    sizes="(min-width: 768px) 29vw, 44vw"
                    unoptimized={typeof first.image !== "string" || first.image.startsWith("http://")}
                    className="object-cover motion-safe:transition-transform motion-safe:duration-700 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-3 flex items-center justify-between font-serif text-[clamp(1.6rem,3vw,4rem)] leading-none tracking-tight [overflow-wrap:anywhere]">
                  {item.title}<span className="-rotate-[135deg] motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"><Arrow /></span>
                </span>
                <span className="mt-3 flex flex-col gap-x-3 gap-y-1 text-xs min-[460px]:flex-row min-[460px]:flex-wrap min-[460px]:items-center min-[460px]:justify-between md:text-sm xl:text-base">
                  <span className="flex items-center gap-2"><OrganicDot tone={first.tone} /> {first.tone.name}</span>
                  {first.price !== null && <span className="tabular-nums">{formatPrice(first.price)} MXN</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) {
    return (
      <StoreMessage
        label="Tienda"
        title={<>No pudimos cargar <em>la maceta</em></>}
        message="Vuelve a la tienda para intentarlo de nuevo."
      />
    );
  }
  const { design, preview, related } = product;
  const first = design.options[0];
  if (!first) notFound();
  const editorial = preview ? editorialPhotos(design.id, first.tone.name) : [];

  return (
    <>
      <HomeHeader />
      <HomeMain>
        <div className="px-[5cqw]">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-3 pb-2 text-xs md:py-4">
            <Link className="py-3 hover:underline" href="/">Inicio</Link>
            <span aria-hidden>/</span>
            <Link className="py-3 hover:underline" href="/tienda">Tienda</Link>
            <span aria-hidden>/</span>
            <span aria-current="page" className="font-semibold">{design.title}</span>
          </nav>
          <ProductDetail
            key={design.id}
            design={design}
            preview={preview}
            editorial={editorial}
          />
          {design.summary && <DesignStory design={design} photos={editorial} />}
          <Related items={related} />
        </div>
      </HomeMain>
      <StoreFooter />
    </>
  );
}
