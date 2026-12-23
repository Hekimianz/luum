import { describe, expect, it } from "vitest";
import type { Design } from "../catalog/catalog";
import { filament } from "../catalog/materials";
import { addLine, lineKey, readLines, resolveCart, restoreLine, setQuantity, type CartLine } from "./cart";

const [arena, raiz] = filament.colors;
const catalog: Design[] = [{
  id: "study", title: "Test", collection: null, note: "",
  options: [
    { tone: arena, size: "M", price: 50125, image: "a.webp", alt: "M" },
    { tone: arena, size: "S", price: 40990, image: "s.webp", alt: "S" },
    { tone: raiz, size: "M", price: 55555, image: "b.webp", alt: "M" },
  ],
}];
const line: CartLine = { productId: "study", color: arena.id, size: "M", quantity: 1 };

describe("shopping bag", () => {
  it("combines only identical variants and computes totals in centavos", () => {
    const lines = [line, line, { ...line, size: "S" }, { ...line, color: raiz.id }]
      .reduce<CartLine[]>(addLine, []);
    expect(lines).toHaveLength(3);
    const cart = resolveCart(lines, catalog);
    expect(cart.items.map((item) => item.amount)).toEqual([55555, 40990, 100250]);
    expect(cart.subtotal).toBe(196795);
    expect(cart.unavailable).toBe(false);
  });

  it("adds the full selected quantity on both the first and subsequent additions", () => {
    const lines = addLine([], { ...line, quantity: 2 });
    expect(addLine(lines, { ...line, quantity: 3 })).toEqual([{ ...line, quantity: 5 }]);
    for (const quantity of [0, -1, 1.2, Infinity, NaN, Number.MAX_SAFE_INTEGER]) {
      expect(addLine(lines, { ...line, quantity })).toEqual(lines);
    }
  });

  it("changes only the requested line and removes it at zero", () => {
    const other = { ...line, productId: "other" };
    const changed = setQuantity([line, other], lineKey(line), 3);
    expect(changed).toEqual([{ ...line, quantity: 3 }, other]);
    expect(setQuantity(changed, lineKey(line), 0)).toEqual([other]);
    for (const value of [NaN, -1, 0.5, Infinity]) {
      expect(setQuantity(changed, lineKey(line), value)).toEqual(changed);
    }
  });

  it("restores the removed selection in place without replacing newer quantities from another tab", () => {
    const removed = { ...line, quantity: 3 };
    const other = { ...line, color: raiz.id };
    expect(restoreLine([other], removed, 0)).toEqual([removed, other]);
    expect(restoreLine([other], removed, 1)).toEqual([other, removed]);
    expect(restoreLine([other, line], removed, 0)).toEqual([other, line]);
  });

  it("keeps unavailable pieces visible without substituting or charging for them", () => {
    const cart = resolveCart([line, { ...line, size: "L" }, { ...line, productId: "gone" }], catalog);
    expect(cart.items).toHaveLength(3);
    expect(cart.items[1]?.option).toBeUndefined();
    expect(cart.unavailable).toBe(true);
    expect(cart.subtotal).toBe(50125);
  });

  it("recovers valid selections and ignores stored prices, duplicates and malformed data", () => {
    expect(readLines("bad json")).toEqual([]);
    expect(readLines("{}")).toEqual([]);
    const saved = readLines(JSON.stringify([line, null, { ...line, price: 1 }, { ...line, quantity: -3 }]));
    expect(saved).toEqual([line]);
    expect(resolveCart(saved, catalog).subtotal).toBe(50125);
  });
});
