import { z } from "zod";
import { filament } from "../catalog/materials";
import { discountCode, optionalCode } from "../discounts/discount";
import { previewCoupon } from "../checkout/preview";

const text = (max: number) => z.string().trim().min(1, "Completa todos los campos obligatorios.")
  .max(max, `Usa hasta ${max} caracteres.`);
const id = z.uuid("El registro no es válido. Actualiza la página.");
const color = z.enum(filament.colors.map((tone) => tone.id), "Selecciona un tono.");
const positive = z.string().regex(/^[1-9]\d*$/, "Usa cantidades enteras mayores que cero.")
  .transform(Number).pipe(z.int32("La cantidad es demasiado grande."));
const optionalNumber = z.union([z.literal("").transform(() => undefined), positive]).optional();
const checkbox = z.literal("on").optional().transform((value) => value === "on");

export const pesos = z.string().trim().regex(/^\d+(?:\.\d{1,2})?$/, "Escribe el precio en pesos con hasta dos decimales.")
  .transform((value) => {
    const [whole, fraction = ""] = value.split(".");
    return Number(whole + fraction.padEnd(2, "0"));
  }).pipe(z.int32("El precio excede el límite del catálogo."));

const reserved = new Intl.Collator("es-MX", { sensitivity: "base" });
const collection = z.object({
  kind: z.literal("collection"), id: id.optional(), published: checkbox,
  name: text(100).refine((name) => !filament.colors.some((tone) => reserved.compare(name, tone.name) === 0),
    "Ese nombre está reservado para un tono de filamento."),
});
const product = z.object({
  kind: z.literal("product"), id: id.optional(), collection_id: id, name: text(120),
  description: text(2400), published: checkbox,
});
const variant = z.object({
  kind: z.literal("variant"), id: id.optional(), product: id, size: text(60), color, price: pesos,
  dimensions: z.string().trim().max(100).transform((value) => value || undefined),
  days: optionalNumber, minutes: optionalNumber, grams: optionalNumber, available: checkbox,
});

export const maxPhotoBytes = 4 * 1024 * 1024;
const photo = z.object({
  kind: z.literal("photo"), product: id, color, alt: text(240),
  position: z.string().regex(/^\d+$/, "Indica una posición válida.").transform(Number).pipe(z.int32()),
  approved: z.literal("on", "Confirma que la foto está aprobada para uso público."),
  file: z.file("Selecciona una foto.").min(1).max(maxPhotoBytes, "La foto debe pesar como máximo 4 MB.")
    .mime(["image/jpeg", "image/png", "image/webp", "image/avif"], "Usa una foto JPEG, PNG, WebP o AVIF."),
});
const removePhoto = z.object({
  kind: z.literal("removePhoto"), product: id, color, path: text(1024),
  position: z.string().regex(/^-?\d+$/).transform(Number).pipe(z.int32()),
});
const movement = { id, note: text(240) };
const handle = text(120).transform((value) => value.replace(/^@/, "").toLowerCase())
  .pipe(z.string().regex(/^[a-z0-9._]+$/, "Escribe el usuario de Instagram sin espacios ni enlaces."));
const optionalText = (max: number) => z.string().trim().max(max, `Usa hasta ${max} caracteres.`)
  .transform((s) => s || null);
const date = z.union([z.literal("").transform(() => null), z.iso.date("Revisa la fecha.")]);
export const reportDates = z.object({ from: date, until: date })
  .refine(({ from, until }) => !from || !until || from <= until, "La fecha inicial debe ser anterior o igual a la final.");
const customer = z.object({
  kind: z.literal("customer"), id: id.optional(), instagram: handle.optional(),
  name: optionalText(120), notes: optionalText(1200), phone: optionalText(32),
  email: z.union([z.literal("").transform(() => null), z.email("Revisa el correo electrónico.").max(254)]),
}).refine((data) => data.id || data.instagram, "Escribe el usuario de Instagram.");
const discount = z.object({
  kind: z.literal("discount"), editing: checkbox, active: checkbox,
  code: discountCode.refine((s) => s !== previewCoupon, "DEMO10 está reservado para el checkout de prueba."),
  mode: z.enum(["percent", "fixed"]), amount: pesos.refine((n) => n > 0, "El descuento debe ser mayor que cero."),
  minimum: pesos, start: date, end: date,
}).refine((d) => d.mode !== "percent" || d.amount <= 10000, "El descuento no puede exceder el 100 %.")
  .refine((d) => !d.start || !d.end || d.end >= d.start, "Revisa el orden de las fechas.");
const nonnegative = z.union([z.literal("0").transform(() => 0), positive]);
const task = { task: id, version: positive };
const lines = z.array(z.object({ variant: id, quantity: positive })).min(1, "Agrega una variante.")
  .refine((items) => new Set(items.map((item) => item.variant)).size === items.length,
    "Usa la cantidad para pedir varias piezas de la misma variante.");

export function readAdminForm(form: FormData) {
  const data = Object.fromEntries(form);
  if (data.kind === "order") {
    const quantities = form.getAll("quantity");
    return { ...data, lines: form.getAll("variant").map((variant, i) => ({ variant, quantity: quantities[i] })) };
  }
  if (data.kind === "pay") {
    const batches = Object.fromEntries([...form].filter(([key]) => key.startsWith("lot-"))
      .map(([key, value]) => [key.slice(4), value]));
    return { ...data, batches };
  }
  return data;
}

export const adminInput = z.discriminatedUnion("kind", [
  collection, product, variant, photo, removePhoto, customer, discount,
  z.object({ kind: z.literal("order"), id, contact: handle.transform((s) => "@" + s).pipe(text(120)),
    delivery: text(800), shipping: pesos, lines, code: optionalCode.optional() }),
  z.object({ kind: z.literal("pay"), order: id, batches: z.record(id, id) }),
  z.object({ kind: z.literal("advance"), order: id, target: z.enum(["cancelled", "shipped", "delivered"]) }),
  z.object({ ...task, kind: z.enum(["start", "inspect", "prioritize", "normalize"]) }),
  z.object({ ...task, kind: z.literal("retry"), batch: id }),
  z.object({ ...task, kind: z.literal("fail"), minutes: nonnegative, grams: nonnegative, reason: text(240) }),
  z.object({ ...task, kind: z.literal("approve"), minutes: positive, grams: positive, waste: nonnegative }),
  z.object({ ...movement, kind: z.literal("receive"), color, lot: text(80), grams: positive }),
  z.object({ ...movement, kind: z.enum(["consume", "reserve", "waste"]), batch: id, grams: positive }),
  z.object({ ...movement, kind: z.enum(["release", "use_reserved"]), reservation: id }),
]);
export type AdminInput = z.infer<typeof adminInput>;
