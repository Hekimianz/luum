import { z } from "zod";
import { lineKey, lineSchema, resolveCart, type CartLine } from "../cart/cart";
import type { Design } from "../catalog/catalog";
import { previewDestination, previewTotals } from "./preview";
import { optionalCode } from "../discounts/discount";

const requiredText = z.string().trim().min(1, "Completa este campo.").max(120, "Usa hasta 120 caracteres.");

export const deliverySchema = z.object({
  email: z.string().trim().pipe(z.email("Escribe un correo válido.").max(254, "El correo es demasiado largo.")),
  phone: z.string().trim().regex(/^(?:\+52[ -]?)?(?:\d[ -]?){9}\d$/, "Escribe los 10 dígitos de tu teléfono."),
  name: requiredText.regex(/\p{L}/u, "Escribe el nombre de quien recibe."),
  postalCode: z.string().regex(/^\d{5}$/, "Escribe un código postal de 5 dígitos.")
    .refine((value) => !!previewDestination(value), "Fuera de la cobertura de prueba. Usa 06700 o 53000."),
  neighborhood: requiredText,
  street: requiredText,
  interior: z.string().trim().max(60, "Usa hasta 60 caracteres."),
});

export type Delivery = z.infer<typeof deliverySchema>;
export const paymentLabels = {
  card: "Tarjeta de crédito o débito",
  transfer: "Transferencia bancaria",
  mercadoPago: "Mercado Pago",
};
export type Payment = keyof typeof paymentLabels;

export const checkoutLines = z.array(lineSchema).min(1).refine(
  (lines) => new Set(lines.map(lineKey)).size === lines.length,
);

export const checkoutInput = z.object({
  lines: checkoutLines,
  delivery: deliverySchema,
  payment: z.enum(["card", "transfer", "mercadoPago"]),
  code: optionalCode,
});

export function priceBag(lines: CartLine[], catalog: Design[]) {
  const { items, subtotal, unavailable } = resolveCart(lines, catalog);
  if (!items.length || subtotal === null || unavailable) return null;
  const pieces = items.flatMap(({ line, key, design, option, amount }) => {
    if (!design || !option || amount === null) return [];
    return [{
      key, quantity: line.quantity, title: design.title, size: line.size, amount,
      tone: option.tone, image: option.image, alt: option.alt,
    }];
  });
  return { pieces, subtotal };
}

export type PricedBag = NonNullable<ReturnType<typeof priceBag>>;

export function reviewSnapshot(bag: PricedBag, total: number) {
  return JSON.stringify([total, bag.pieces.map(({ key, title, quantity, amount }) => [key, title, quantity, amount])]);
}

export function quotePreview(input: z.infer<typeof checkoutInput>, bag: PricedBag | null, savings?: number) {
  if (!bag) return null;
  const totals = previewTotals(bag.subtotal, input.delivery.postalCode, input.code, savings);
  if (!totals) return null;
  return { bag, totals, payment: input.payment };
}
