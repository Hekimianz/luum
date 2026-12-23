import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/features/cart/cart-provider";
import { Arrow } from "./illustrations";
import bag from "./images/empty-bag.webp";

export function EmptyCart({ drawer }: { drawer: boolean }) {
  const { closeBag } = useCart();
  const Heading = drawer ? "h2" : "h1";

  return (
    <div className={drawer
      ? "home-intro flex flex-1 flex-col items-center justify-center px-6 pt-3 pb-14 text-center"
      : "home-intro flex flex-1 flex-col items-center justify-center gap-7 border-y border-forest/20 py-10 text-center md:flex-row-reverse md:gap-[6cqw] md:py-[4cqw] md:text-left"}>
      <Image
        src={bag}
        alt=""
        unoptimized
        loading="eager"
        className={drawer
          ? "mb-7 w-[min(56vw,30dvh,15rem)]"
          : "w-[min(57vw,30dvh)] md:w-[min(38cqw,54dvh,42rem)]"}
      />
      <div className={drawer ? "" : "md:w-[43cqw]"}>
        <Heading className={drawer
          ? "font-serif text-[clamp(2.3rem,10vw,3.75rem)] leading-none tracking-[-0.05em]"
          : "font-serif text-[clamp(3.5rem,13cqw,6rem)] leading-[0.9] tracking-[-0.055em] md:text-[min(9cqw,12rem)]"}>
          Tu bolsa <em className={drawer ? "" : "block"}>está vacía</em>
        </Heading>
        <p className={`mt-5 max-w-[22rem] text-sm leading-relaxed text-pretty ${drawer ? "mx-auto" : "mx-auto md:mx-0 md:mt-7 lg:text-base"}`}>
          Explora las formas y elige el color que mejor va con tu espacio.
        </p>
        <Link
          href="/tienda"
          onNavigate={closeBag}
          className="explore-link group mt-7 inline-flex min-h-14 items-center justify-center gap-7 bg-forest px-8 text-sm font-medium text-ivory motion-safe:transition-colors"
        >
          Explorar macetas <span className="-rotate-90 motion-safe:transition-transform group-hover:translate-x-1"><Arrow /></span>
        </Link>
      </div>
    </div>
  );
}
