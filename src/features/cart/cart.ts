import { z } from "zod";
import type { Design, Option } from "../catalog/catalog";
import { filament } from "../catalog/materials";

export const lineSchema = z.object({
  productId: z.string().min(1),
  color: z.string().min(1),
  size: z.string().min(1).nullable(),
  quantity: z.int().positive(),
});

export type CartLine = z.infer<typeof lineSchema>;
export type CartItem = ReturnType<typeof resolveCart>["items"][number];

export function publishedIds(lines: CartLine[]) {
  const uuid = z.uuid();
  return [...new Set(lines.map((line) => line.productId).filter((id) => uuid.safeParse(id).success))].sort();
}

export function lineFor(design: Design, option: Option, quantity = 1): CartLine {
  return { productId: design.id, color: option.tone.id, size: option.size, quantity };
}

// Mirrors the unique (product_id, color_id, size_label) constraint.
export function lineKey({ productId, color, size }: CartLine) {
  return JSON.stringify([productId, color, size]);
}

export function readLines(raw: string): CartLine[] {
  const unique = new Map<string, CartLine>();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    for (const entry of parsed) {
      const result = lineSchema.safeParse(entry);
      if (result.success) unique.set(lineKey(result.data), result.data);
    }
  } catch {
    return [];
  }
  return [...unique.values()];
}

export function addLine(lines: CartLine[], line: CartLine) {
  if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) return lines;
  const key = lineKey(line);
  const previous = lines.find((item) => lineKey(item) === key);
  if (!previous) return [line, ...lines];
  return setQuantity(lines, key, previous.quantity + line.quantity);
}

export function setQuantity(lines: CartLine[], key: string, quantity: number) {
  if (!Number.isSafeInteger(quantity) || quantity < 0) return lines;
  if (quantity === 0) return lines.filter((item) => lineKey(item) !== key);
  return lines.map((item) => lineKey(item) === key ? { ...item, quantity } : item);
}

export function restoreLine(lines: CartLine[], line: CartLine, position: number) {
  if (lines.some((item) => lineKey(item) === lineKey(line))) return lines;
  return lines.toSpliced(position, 0, line);
}

export function resolveCart(lines: CartLine[], catalog: Design[]) {
  const items = lines.map((line) => {
    const design = catalog.find((item) => item.id === line.productId);
    // Never substitute a different size or color for a saved selection.
    const option = design?.options.find(({ tone, size }) => tone.id === line.color && size === line.size);
    const tone = filament.colors.find(({ id }) => id === line.color);
    const amount = option?.price == null ? null : option.price * line.quantity;
    return { line, key: lineKey(line), design, option, tone, amount };
  });
  const total = items.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  return {
    items,
    subtotal: Number.isSafeInteger(total) ? total : null,
    unavailable: items.some((item) => item.amount === null),
  };
}
