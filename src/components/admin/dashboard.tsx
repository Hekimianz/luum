import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Sprig } from "@/components/storefront/illustrations";
import { signOut } from "@/app/estudio/[key]/actions";
import { loadStudio, type Studio, type StudioClient } from "@/features/admin/load-studio";
import { balances, grams } from "@/features/admin/studio";
import { BalanceList, EmptyProducts, ProductList } from "./shared";
import { Collections, Products } from "./products";
import { Inventory } from "./inventory";
import { Orders } from "./orders";
import { Production } from "./production";
import { Customers } from "./customers";
import { Discounts } from "./discounts";
import { Sales } from "./sales";
import { Activity } from "./activity";

const sections = [
  { slug: "inicio", title: "Resumen", href: "?seccion=inicio" },
  { slug: "pedidos", title: "Pedidos", href: "?seccion=pedidos" },
  { slug: "produccion", title: "Producción", href: "?seccion=produccion" },
  { slug: "productos", title: "Productos", href: "?seccion=productos" },
  { slug: "colecciones", title: "Colecciones", href: "?seccion=colecciones" },
  { slug: "materiales", title: "Materiales", href: "?seccion=materiales" },
  { slug: "clientes", title: "Clientes", href: "?seccion=clientes" },
  { slug: "descuentos", title: "Descuentos", href: "?seccion=descuentos" },
  { slug: "ventas", title: "Ventas", href: "?seccion=ventas" },
] as const;

async function Overview({ studio, client }: { studio: Studio; client: StudioClient }) {
  const [pending, active, ready] = await Promise.all([
    client.from("orders").select("id", { count: "exact", head: true }).eq("fulfillment", "pending"),
    client.from("production_tasks").select("id", { count: "exact", head: true }).not("state", "in", "(approved,cancelled)"),
    client.from("orders").select("id", { count: "exact", head: true }).eq("fulfillment", "ready"),
  ]);
  const stock = balances(studio.batches);
  const visible = studio.products.filter((item) => item.status === "En tienda").length;
  const available = stock.reduce((total, item) => total + item.available, 0);
  const reserved = stock.reduce((total, item) => total + item.reserved, 0);
  return (
    <>
      <div className="studio-heading">
        <h1>Vista <em>general</em></h1>
        <Link className="studio-primary" href={studio.collections.length ? "?seccion=productos&producto=nuevo" : "?seccion=colecciones"}>
          {studio.collections.length ? "Nuevo producto" : "Nueva colección"} <span aria-hidden>＋</span>
        </Link>
      </div>
      <dl className="studio-stats">
        {[
          ["Productos en tienda", visible, `De ${studio.products.length} en catálogo`],
          ["Colecciones", studio.collections.length, `${studio.collections.filter((item) => item.published).length} publicadas`],
          ["Filamento disponible", grams(available), `${grams(reserved)} reservados`],
          ["Existencia física", grams(available + reserved), `${studio.batches.length} lotes registrados`],
        ].map(([name, value, note]) => (
          <div key={name}><dt>{name}</dt><dd>{value}</dd><dd>{note}</dd></div>
        ))}
      </dl>
      <div className="mt-5 grid gap-2 border-b border-forest/20 pb-4 sm:grid-cols-3">
        <Link className="studio-link" href="?seccion=pedidos&estado=pending">Pagos por confirmar ({pending.count ?? "—"})</Link>
        <Link className="studio-link" href="?seccion=produccion">Piezas en producción ({active.count ?? "—"})</Link>
        <Link className="studio-link" href="?seccion=pedidos&estado=ready">Pedidos listos para envío ({ready.count ?? "—"})</Link>
      </div>
      <div className="studio-columns mt-10">
        <section>
          <div className="studio-subhead"><h2>Catálogo</h2><Link className="studio-link" href="?seccion=productos">Ver productos</Link></div>
          {studio.products.length ? <ProductList products={studio.products.slice(0, 5)} /> : <EmptyProducts collections={studio.collections} />}
        </section>
        <section>
          <div className="studio-subhead"><h2>Filamentos</h2><Link className="studio-link" href="?seccion=materiales">Ver inventario</Link></div>
          <BalanceList batches={studio.batches} />
        </section>
      </div>
    </>
  );
}

type Query = Awaited<PageProps<"/estudio/[key]">["searchParams"]>;

export async function Dashboard({ client, email, userId, displayName, query }: {
  client: StudioClient; email?: string; userId: string; displayName: string | null; query: Query;
}) {
  const page = typeof query.pagina === "string" && /^\d{1,6}$/.test(query.pagina) ? Number(query.pagina) : 0;
  const section = query.seccion === "actividad" ? { slug: "actividad", href: "?seccion=actividad" } as const :
    sections.find((item) => item.slug === query.seccion) ?? sections[0];
  const studio = ["clientes", "descuentos", "ventas", "actividad"].includes(section.slug) ? null : await loadStudio(client, page);
  return (
    <div className="studio">
      <header className="border-b border-forest/20 bg-ivory">
        <div className="studio-width flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 lg:py-5">
          <div className="flex items-center gap-5">
            <Link href="?seccion=inicio" aria-label="LUUM, administración"><BrandLogo className="w-29 sm:w-34" /></Link>
            <p className="hidden border-l border-forest/30 py-1 pl-5 text-xs tracking-widest uppercase sm:block">Estudio</p>
          </div>
          <form action={signOut} className="flex flex-wrap items-center gap-x-4 sm:gap-x-6">
            <p className="hidden text-xs md:block">Sesión de administración activa para {displayName ?? email}</p>
            {displayName && <strong className="md:hidden">{displayName}</strong>}
            <Link className="studio-link" href="?seccion=actividad" aria-current={section.slug === "actividad" ? "page" : undefined}>Actividad</Link>
            <button className="studio-link">Cerrar sesión</button>
          </form>
        </div>
        <nav aria-label="Administración" className="studio-width grid grid-cols-3 items-center gap-x-2 lg:flex lg:gap-x-5 xl:gap-x-8">
          {sections.map((item) => (
            <Link href={item.href} key={item.slug} className="studio-tab" aria-current={section === item ? "page" : undefined}>{item.title}</Link>
          ))}
          <Link className="studio-link ml-auto hidden xl:inline-flex" href="/tienda">Ver tienda ↗</Link>
        </nav>
      </header>
      <main className="studio-width py-8 md:py-12">
        {query.error === "logout" && <p role="alert">No pudimos cerrar la sesión. Intenta de nuevo.</p>}
        {section.slug === "actividad" ? <Activity client={client} page={page} actor={query.actor} area={query.area} />
          : section.slug === "clientes" ? <Customers client={client} selected={query.cliente} search={query.buscar} page={page} />
          : section.slug === "descuentos" ? <Discounts client={client} page={page} />
          : section.slug === "ventas" ? <Sales client={client} from={query.desde} until={query.hasta} />
          : !studio ? (
          <section><h1>Estudio</h1><p role="alert" className="my-5">No pudimos cargar el panel. Revisa la conexión a la base de datos.</p>
            <Link href={section.href} className="studio-link">Volver a intentar</Link></section>
        ) : section.slug === "colecciones" ? <Collections studio={studio} />
          : section.slug === "productos" ? <Products studio={studio} selected={query.producto} />
          : section.slug === "materiales" ? <Inventory studio={studio} page={page} userId={userId} />
          : section.slug === "pedidos" ? <Orders studio={studio} client={client} page={page} filter={query.estado} selected={query.pedido} customer={query.cliente} userId={userId} />
          : section.slug === "produccion" ? <Production client={client} batches={studio.batches} page={page} />
          : <Overview studio={studio} client={client} />}
      </main>
      <footer className="studio-width flex flex-wrap items-center justify-between gap-3 border-t border-forest/20 py-5 text-xs">
        <span className="flex items-center gap-3"><Sprig /> Diseño con raíces.</span>
        <span className="md:hidden">{displayName ?? email}</span>
        <Link href="/tienda" className="studio-link xl:hidden">Ver tienda ↗</Link>
      </footer>
    </div>
  );
}
