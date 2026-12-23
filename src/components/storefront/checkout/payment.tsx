import { useState } from "react";
import { paymentLabels, type Payment } from "@/features/checkout/checkout";
import { previewCoupon } from "@/features/checkout/preview";
import { formatPrice } from "@/lib/money";
import { inputClass, textButton } from "./delivery";

export function PaymentOptions({ payment, onPayment, code, onCode, savings }: {
  payment: Payment;
  onPayment: (value: Payment) => void;
  code: string;
  savings: number;
  onCode: (value: string) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <>
      <h2 className="font-serif text-3xl tracking-tight">Mercado Pago</h2>
      {payment === "mercadoPago" ? (
        <p className="mt-3 border-b border-forest/30 pb-6 text-sm leading-relaxed">
          Después de revisar tu pedido, elegirás cómo pagar en el portal de prueba de Mercado Pago.
          Usa únicamente datos de prueba.
        </p>
      ) : (
      <fieldset className="mt-3">
        <legend className="mb-5 text-sm leading-relaxed">Simulación local. Elige un método de ejemplo sin salir de LUUM ni ingresar datos bancarios.</legend>
        {(["card", "transfer"] as const).map((method) => (
          <label key={method} className="flex min-h-18 cursor-pointer items-center gap-4 border-t border-forest/30 px-3 last:border-b has-checked:bg-sage/20 sm:px-5">
            <input type="radio" name="payment" className="size-5 accent-forest" value={method} checked={payment === method}
              onChange={() => onPayment(method)} />
            <span className="font-medium">{paymentLabels[method]}</span>
          </label>
        ))}
      </fieldset>
      )}
      <div className="mt-7">
        {code ? (
          <div className="flex items-center justify-between gap-3">
            <p role="status" className="[overflow-wrap:anywhere]">{code} · {formatPrice(savings)} de descuento en macetas</p>
            <button className={textButton} onClick={() => { onCode(""); setDraft(""); }}>Quitar código</button>
          </div>
        ) : (
          <form onSubmit={(event) => {
            event.preventDefault();
            onCode(draft);
          }}>
            <label className="text-sm font-medium" htmlFor="coupon">Código de descuento (opcional)</label>
            <div className="mt-2 flex items-center gap-5">
              <input id="coupon" required autoComplete="off" maxLength={40} className={inputClass}
                value={draft} onChange={(event) => setDraft(event.target.value)} aria-describedby="coupon-hint" />
              <button className={textButton}>Aplicar</button>
            </div>
            <p className="mt-2 text-sm" id="coupon-hint">Prueba con {previewCoupon}.</p>
          </form>
        )}
      </div>
    </>
  );
}
