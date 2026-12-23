import Link from "next/link";
import { CartContents } from "@/components/storefront/cart-contents";
import { HomeHeader } from "@/components/storefront/home-header";
import { StoreFooter } from "@/components/storefront/store-footer";

export const metadata = {
  title: "Tu bolsa — LUUM",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#f6f5ef] bg-[url('/luum-paper.svg')]">
      <HomeHeader />
      <main className="store-width @container flex flex-1 flex-col px-[min(5vw,122px)]">
        <nav aria-label="Ruta de navegación" className="flex items-center gap-3 py-3 text-xs md:py-5">
          <Link className="py-3 hover:underline" href="/">Inicio</Link>
          <span aria-hidden>/</span>
          <Link className="py-3 hover:underline" href="/tienda">Tienda</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="font-semibold">Bolsa</span>
        </nav>
        <CartContents />
      </main>
      <StoreFooter />
    </div>
  );
}
