import Link from "next/link";
import { cookies } from "next/headers";
import { BrandLogo } from "@/components/brand-logo";
import { receiptCookie, testConfig, testPaymentStatus } from "@/features/payments/mercado-pago";

export const metadata = {
  title: "Prueba de Mercado Pago — LUUM",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
} as const;

const messages = {
  approved: "Pago de prueba aprobado",
  pending: "Pago de prueba pendiente",
  failed: "Pago de prueba no completado",
  unknown: "No pudimos verificar esta prueba",
  unavailable: "Mercado Pago no respondió",
};

export default async function PaymentReturn({ searchParams }: PageProps<"/checkout/retorno">) {
  const config = testConfig();
  const receipt = (await cookies()).get(receiptCookie);
  const { order_id: id } = await searchParams;
  const status = config && receipt ? await testPaymentStatus(config, receipt.value, id) : "unknown";
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f6f5ef] bg-[url('/luum-paper.svg')] px-[5vw] py-12 text-center">
      <section className="max-w-2xl">
        <Link href="/" aria-label="LUUM, inicio"><BrandLogo className="mx-auto w-36" /></Link>
        <p className="mt-12 text-xs font-semibold tracking-widest uppercase">Mercado Pago · Prueba</p>
        <h1 className="mt-4 font-serif text-5xl leading-none tracking-tight text-balance sm:text-7xl">{messages[status]}</h1>
        <p className="mx-auto mt-6 max-w-md text-balance">Esta prueba no genera pedidos ni envíos. Tus macetas siguen en la bolsa.</p>
        {(status === "pending" || status === "unavailable") && typeof id === "string" && (
          <a href={`/checkout/retorno?order_id=${encodeURIComponent(id)}`} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">
            Consultar de nuevo
          </a>
        )}
        <div>
          <Link href="/carrito" className="explore-link mt-8 inline-flex min-h-14 items-center bg-forest px-8 text-sm font-semibold text-ivory">
            Volver a la bolsa
          </Link>
        </div>
      </section>
    </main>
  );
}
