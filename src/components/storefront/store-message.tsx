import Link from "next/link";
import { HomeHeader } from "@/components/storefront/home-header";
import { StoreFooter } from "@/components/storefront/store-footer";
import { Arrow, ContourLines, Sprig } from "@/components/storefront/illustrations";

export function StoreMessage({ label, title, message }: {
  label: string;
  title: React.ReactNode;
  message: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <HomeHeader />
      <main className="store-width relative isolate grid flex-1 place-items-center overflow-hidden bg-sand/30 px-[5vw] py-20 text-center">
        <ContourLines className="right-0 -z-10 w-[50vw] md:w-[32vw]" />
        <div className="home-intro">
          <p className="flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.16em] uppercase">
            <Sprig /> {label}
          </p>
          <h1 className="mt-6 font-serif text-[clamp(3rem,7.5vw,8rem)] leading-none tracking-[-0.05em]">
            {title}
          </h1>
          <p className="mt-5 text-balance">{message}</p>
          <Link className="explore-link mt-8 inline-flex min-h-12 items-center gap-5 bg-forest px-7 text-sm text-ivory motion-safe:transition-colors" href="/tienda">
            <span className="rotate-90"><Arrow /></span> Volver a la tienda
          </Link>
        </div>
      </main>
      <StoreFooter />
    </div>
  );
}
