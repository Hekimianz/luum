"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/features/cart/cart-provider";
import type { CartLine } from "@/features/cart/cart";
import { checkPreview, loadCheckout, openTestPortal } from "@/features/checkout/actions";
import { paymentLabels, reviewSnapshot, type Delivery, type Payment, type PricedBag } from "@/features/checkout/checkout";
import { previewDestination, previewTotals } from "@/features/checkout/preview";
import { formatPrice } from "@/lib/money";
import { EmptyCart } from "../empty-cart";
import { Arrow, Sprig } from "../illustrations";
import { DeliveryForm, primaryClass, textButton } from "./delivery";
import { PaymentOptions } from "./payment";
import { Summary } from "./summary";

const steps = ["Entrega", "Pago", "Revisión"];
const titles = [<>Datos de <em>entrega</em></>, <>Método de <em>pago</em></>, <>Revisa tu <em>pedido</em></>];

function CheckoutSteps({ lines, bag, sandbox }: { lines: CartLine[]; bag: PricedBag; sandbox: boolean }) {
  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState<Delivery>();
  const [postalCode, setPostalCode] = useState("");
  const [payment, setPayment] = useState<Payment>(sandbox ? "mercadoPago" : "card");
  const [attempt, setAttempt] = useState("");
  const [code, setCode] = useState("");
  const [savings, setSavings] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [changed, setChanged] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const previous = useRef(step);
  const destination = previewDestination(postalCode);
  const totals = previewTotals(bag.subtotal, postalCode, code, savings);

  useEffect(() => {
    if (previous.current !== step) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      previous.current = step;
    }
  }, [step]);

  function goTo(next: number) {
    setError("");
    setStep(next);
  }

  function clearCoupon() {
    setCode("");
    setSavings(0);
    setStep(1);
    setError("Código no válido. Revisa la vigencia y la compra mínima.");
  }

  async function applyCoupon(value: string) {
    if (!delivery || pending) return;
    setError("");
    const normalized = value.trim().toUpperCase();
    if (!normalized) {
      if (!code) return clearCoupon();
      setCode("");
      setSavings(0);
      return;
    }
    setPending(true);
    try {
      const result = await checkPreview({ lines, delivery, payment, code: normalized });
      if (result.status === "invalid" || result.status === "coupon") return clearCoupon();
      if (result.status === "retry") return setError("No pudimos verificar el código. Vuelve a intentarlo.");
      if (result.status === "unavailable" || reviewSnapshot(result.bag, 0) !== reviewSnapshot(bag, 0)) {
        return setChanged(true);
      }
      setCode(normalized);
      setSavings(result.totals.discount);
    } catch {
      setError("No pudimos verificar el código. Revisa tu conexión.");
    } finally {
      setPending(false);
    }
  }

  async function advance() {
    if (!delivery || pending) return;
    if (!totals) return setChanged(true);
    setPending(true);
    setError("");
    try {
      const request = { lines, delivery, payment, code };
      const reviewed = reviewSnapshot(bag, totals.total);
      if (step === 2 && sandbox) {
        const portal = await openTestPortal(request, attempt, reviewed);
        if (portal.status === "redirect") {
          window.location.assign(portal.url);
        } else if (portal.status === "coupon") {
          clearCoupon();
        } else if (portal.status === "unavailable") {
          setChanged(true);
        } else if (portal.status === "configuration") {
          setError("Abre la tienda desde la dirección HTTPS configurada para la prueba de Mercado Pago.");
        } else {
          setError("No pudimos abrir Mercado Pago. Tu bolsa sigue guardada. Vuelve a intentarlo.");
        }
        return;
      }
      const result = await checkPreview(request);
      if (result.status === "coupon") {
        clearCoupon();
      } else if (result.status === "invalid") {
        setError("Verifica tus datos de entrega y el método de pago.");
      } else if (result.status === "retry") {
        setError("No pudimos consultar los precios. Vuelve a intentarlo.");
      } else if (result.status === "unavailable" || reviewed !== reviewSnapshot(result.bag, result.totals.total)) {
        setChanged(true);
      } else {
        setAttempt(result.attempt);
        goTo(step + 1);
      }
    } catch {
      setError("No pudimos verificar tu pedido. Revisa tu conexión y vuelve a intentarlo.");
    } finally {
      setPending(false);
    }
  }

  if (changed) return <Unavailable />;
  if (step === 3 && totals) {
    return (
      <section className="home-intro m-auto max-w-xl text-center">
        <div className="flex justify-center"><Sprig /></div>
        <h1 ref={heading} tabIndex={-1} className="mt-5 font-serif text-6xl leading-none tracking-[-0.05em] outline-none md:text-8xl">
          Prueba <em>completada</em>
        </h1>
        <p className="mt-6 font-medium">{paymentLabels[payment]} · <span className="whitespace-nowrap">{formatPrice(totals.total)} MXN</span></p>
        <p className="mx-auto mt-4 max-w-sm text-balance">No se hizo ningún cargo ni se creó un pedido. Tus macetas siguen en la bolsa.</p>
        <Link href="/tienda" className={`${primaryClass} mx-auto mt-8 sm:w-fit`}>Volver a la tienda</Link>
      </section>
    );
  }

  return (
    <div className="grid items-start gap-x-[7cqw] gap-y-7 lg:grid-cols-[1.35fr_1fr] lg:grid-rows-[auto_1fr]">
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <ol aria-label="Pasos de compra" className="flex items-center gap-3 text-xs font-semibold sm:gap-5 sm:text-sm">
          {steps.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}
              className="flex items-center gap-2 text-forest/75 not-last:flex-1 not-last:after:ml-1 not-last:after:h-px not-last:after:flex-1 not-last:after:bg-forest/30 aria-[current]:text-forest">
              <span className={`organic-control grid size-6 place-items-center text-xs sm:size-8 ${i <= step ? "bg-forest text-ivory" : "border border-forest/45"}`}>{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <h1 ref={heading} tabIndex={-1} className="mt-6 font-serif text-[clamp(2.65rem,8.5cqw,4.8rem)] leading-none tracking-[-0.05em] outline-none lg:text-[6cqw]">
          {titles[step]}
        </h1>
      </div>
      <Summary bag={bag} code={code} totals={totals} expanded={step === 2} />
      <div className="min-w-0 lg:col-start-1 lg:row-start-2">
        {step === 0 ? (
          <DeliveryForm delivery={delivery} onPostalCode={setPostalCode} onSubmit={(data) => {
            setDelivery(data);
            setPostalCode(data.postalCode);
            goTo(1);
          }} />
        ) : (
          <fieldset disabled={pending} className="min-w-0">
            {step === 1 ? (
              <PaymentOptions payment={payment} onPayment={setPayment} code={code} onCode={applyCoupon} savings={savings} />
            ) : delivery && destination && (
              <div className="divide-y divide-forest/25 border-y border-forest/25 text-sm leading-relaxed [overflow-wrap:anywhere]">
                <section className="py-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-3xl tracking-tight">Entrega<span className="hidden sm:inline"> a domicilio</span></h2>
                    <button className={textButton} onClick={() => goTo(0)}>Editar entrega</button>
                  </div>
                  <p className="mt-2">{delivery.name} · {delivery.phone}</p>
                  <p>{delivery.email}</p>
                  <p className="mt-3">{[delivery.street, delivery.interior, delivery.neighborhood].filter(Boolean).join(", ")}</p>
                  <p>{delivery.postalCode}, {destination.municipality}, {destination.state}</p>
                </section>
                <section className="py-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-3xl tracking-tight">Pago</h2>
                    <button className={textButton} onClick={() => goTo(1)}>Editar pago</button>
                  </div>
                  <p className="mt-2">{sandbox ? "Mercado Pago · Portal de prueba" : `Mercado Pago · Simulación local · ${paymentLabels[payment]}`}</p>
                </section>
              </div>
            )}
            {step === 2 && <p className="mt-5 text-sm">{sandbox
              ? "Usa solo tarjetas de prueba en Mercado Pago. No se generará un pedido en LUUM."
              : "Esta simulación no abre Mercado Pago ni genera cargos, pedidos o envíos."}</p>}
            {error && <p role="alert" className="mt-4 text-sm text-[#903e28]">{error}</p>}
            <div className="mt-8 flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
              <button className={textButton} onClick={() => goTo(step - 1)}>Volver a {step === 1 ? "entrega" : "pago"}</button>
              <button className={primaryClass} onClick={advance} aria-live="polite">
                {pending ? "Verificando…" : step === 1 ? "Revisar pedido" : sandbox ? "Ir a Mercado Pago" : "Finalizar prueba"}
                <span className="-rotate-90"><Arrow /></span>
              </button>
            </div>
          </fieldset>
        )}
      </div>
    </div>
  );
}

function Unavailable() {
  return (
    <div className="m-auto text-center">
      <h1 className="font-serif text-5xl tracking-tight">Revisa tu bolsa</h1>
      <p role="alert" className="mt-4">Cambió el precio o la disponibilidad de alguna pieza, o no pudimos calcular el total.</p>
      <Link className={`${primaryClass} mx-auto mt-7 sm:w-fit`} href="/carrito">Revisar bolsa</Link>
    </div>
  );
}

function Loading() {
  return <p role="status" className="m-auto text-center font-serif text-3xl">Preparando tu pedido…</p>;
}

function CheckoutBag({ lines }: { lines: CartLine[] }) {
  const [checkout, setCheckout] = useState<Awaited<ReturnType<typeof loadCheckout>>>();
  const [retry, setRetry] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    loadCheckout(lines)
      .then((result) => { if (active) setCheckout(result); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [lines, retry]);

  if (failed) return (
    <div className="m-auto text-center">
      <p role="alert">No pudimos consultar los precios. Tu bolsa sigue guardada.</p>
      <button className={textButton} onClick={() => { setFailed(false); setRetry(retry + 1); }}>Volver a intentar</button>
    </div>
  );
  if (checkout === undefined) return <Loading />;
  if (!checkout) return <Unavailable />;
  return <CheckoutSteps lines={lines} {...checkout} />;
}

export function Checkout() {
  const { ready, lines } = useCart();
  if (!ready) return <Loading />;
  if (!lines.length) return <EmptyCart drawer={false} />;
  // Invalidate any review in progress on cross-tab bag changes.
  return <CheckoutBag key={JSON.stringify(lines)} lines={lines} />;
}
