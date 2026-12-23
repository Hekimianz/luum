"use client";

import { useRef, useState } from "react";
import { pesos } from "@/features/admin/forms";
import { formatPrice } from "@/lib/money";
import type { Tables } from "@/types/database";
import { estimateSavings } from "@/features/discounts/discount";
import { AdminForm } from "./form";

type Selection = { key: number; variant: string; quantity: string };
type Option = { id: string; label: string; price: number };

export function NewOrder({ options, discounts, instagram }: {
  options: Option[]; discounts: Tables<"discounts">[]; instagram?: string;
}) {
  const nextKey = useRef(1);
  const [lines, setLines] = useState<Selection[]>([{ key: 0, variant: "", quantity: "1" }]);
  const [shipping, setShipping] = useState("");
  const [code, setCode] = useState("");
  const fee = pesos.safeParse(shipping);
  const subtotal = lines.reduce((sum, line) => {
    const unitPrice = options.find((item) => item.id === line.variant)?.price ?? 0;
    return sum + unitPrice * Number(line.quantity);
  }, 0);
  const selectedRule = discounts.find((rule) => rule.code === code);
  const savings = selectedRule ? estimateSavings(selectedRule, subtotal) : 0;
  function update(key: number, change: Partial<Selection>) {
    setLines(lines.map((line) => line.key === key ? { ...line, ...change } : line));
  }

  return (
    <AdminForm label="Registrar pedido" className="studio-paper">
      <input type="hidden" name="kind" value="order" />
      <div className="studio-columns">
        <section>
          <h2>Piezas</h2>
          {lines.map((line, i) => {
            const selected = options.find((option) => option.id === line.variant);
            return (
              <div key={line.key} className="border-b border-forest/20 pb-3">
                <label>Variante {i + 1}
                  <select required name="variant" value={line.variant} onChange={(e) => update(line.key, { variant: e.target.value })}>
                    <option value="">Selecciona un diseño</option>
                    {options.map((v) => <option key={v.id} value={v.id}
                      disabled={lines.some((other) => other.key !== line.key && other.variant === v.id)}>
                      {v.label} · {formatPrice(v.price)}
                    </option>)}
                  </select>
                </label>
                {selected && <p className="studio-note">{selected.label} · {formatPrice(selected.price)} por pieza</p>}
                <div className="flex items-end justify-between gap-4">
                  <label className="max-w-36">Cantidad {i + 1}
                    <input name="quantity" type="number" min="1" step="1" required value={line.quantity}
                      onChange={(e) => update(line.key, { quantity: e.target.value })} />
                  </label>
                  {lines.length > 1 && <button type="button" className="studio-link"
                    onClick={() => setLines(lines.filter((item) => item.key !== line.key))}>Quitar variante {i + 1}</button>}
                </div>
              </div>
            );
          })}
          {lines.length < options.length && <button type="button" className="studio-link mt-3"
            onClick={() => setLines([...lines, { key: nextKey.current++, variant: "", quantity: "1" }])}>Agregar otra variante</button>}
          <p className="studio-hint">Incluye variantes disponibles con gramos definidos, incluso de diseños sin publicar.</p>
        </section>
        <section>
          <h2>Entrega</h2>
          <label>Contacto de Instagram<input required name="contact" maxLength={120} placeholder="@usuario"
            defaultValue={instagram ? "@" + instagram : ""} readOnly={!!instagram} /></label>
          <label>Destinatario, dirección e indicaciones<textarea required name="delivery" rows={3} maxLength={800} /></label>
          <label>Envío acordado en MXN<input required name="shipping" inputMode="decimal" placeholder="0.00"
            value={shipping} onChange={(e) => setShipping(e.target.value)} /></label>
          <p className="studio-hint">Verifica la cobertura y acuerda el costo antes de registrar el pedido.</p>
          {!!discounts.length && <label>Código de descuento
            <select name="code" value={code} onChange={(e) => setCode(e.target.value)}>
              <option value="">Sin descuento</option>
              {discounts.map((rule) => <option key={rule.code} value={rule.code}>
                {rule.code} · {rule.kind === "fixed" ? formatPrice(rule.amount) : rule.amount / 100 + " %"}
              </option>)}
            </select>
          </label>}
          {selectedRule && (savings ? <p className="mt-3">Descuento · −{formatPrice(savings)}</p> :
            <p role="alert">El código no aplica. Compra mínima de {formatPrice(selectedRule.minimum_centavos)} en macetas.</p>)}
          <div className="studio-subhead mt-6" aria-live="polite">
            <strong>Total en MXN</strong>
            <strong className="text-xl">{fee.success && Number.isSafeInteger(subtotal) && subtotal >= 0 &&
              subtotal + fee.data <= 2147483647 && (!code || savings > 0) && lines.every((line) => line.variant && Number(line.quantity) > 0)
              ? formatPrice(subtotal + fee.data - savings) : "Por calcular"}</strong>
          </div>
          <p className="studio-note">El pago queda pendiente hasta que confirmes el depósito.</p>
        </section>
      </div>
    </AdminForm>
  );
}
