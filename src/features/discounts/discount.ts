import { z } from "zod";
import type { Tables } from "@/types/database";

export const discountCode = z.string().trim().toUpperCase()
  .regex(/^[A-Z0-9_-]{1,40}$/, "Usa hasta 40 letras sin acentos, números, guiones o guiones bajos.");
export const optionalCode = z.union([z.literal(""), discountCode]);
export const localDay = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Mexico_City" }).format(new Date());

export function availability(rule: Tables<"discounts">, today: string) {
  if (!rule.active) return "Pausado";
  if (rule.starts_on && today < rule.starts_on) return "Programado";
  if (rule.ends_on && today > rule.ends_on) return "Vencido";
  return "Activo";
}

// Admin form estimate only. PostgreSQL re-prices the order before saving.
export function estimateSavings(rule: Tables<"discounts">, subtotal: number) {
  if (!Number.isInteger(subtotal) || subtotal <= 0 || subtotal > 2147483647 || subtotal < rule.minimum_centavos) return 0;
  return rule.kind === "fixed" ? Math.min(subtotal, rule.amount) : Math.round(subtotal * rule.amount / 10000);
}
