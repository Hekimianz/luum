import { describe, expect, it } from "vitest";
import { readLines } from "../cart/cart";
import type { Design } from "../catalog/catalog";
import { filament } from "../catalog/materials";
import { checkoutInput, deliverySchema, priceBag, quotePreview } from "./checkout";
import { previewContact, previewTotals } from "./preview";

const catalog: Design[] = [{
  id: "test", title: "Test", collection: null, note: "",
  options: [{ size: "M", tone: filament.colors[0], price: 19025, image: "test.webp", alt: "Test" }],
}];
const line = { productId: "test", size: "M", color: "beige", quantity: 3 };
const input = { delivery: previewContact, payment: "card", lines: [line], code: "" } as const;

describe("preview checkout", () => {
  it("drops client amounts and computes the discount on merchandise only, in centavos", () => {
    const parsed = checkoutInput.parse({
      ...input, code: " demo10 ", total: 1, discount: 999, shipping: 0, paid: true,
      lines: [{ ...line, price: 1 }],
    });
    expect(parsed).toEqual({ ...input, code: "DEMO10" });
    const quote = quotePreview(parsed, priceBag(parsed.lines, catalog));
    expect(quote?.totals).toEqual({ subtotal: 57075, discount: 5708, shipping: 8500, total: 59867 });
    expect(quote?.bag.pieces[0]).toMatchObject({ title: "Test", size: "M", quantity: 3, amount: 57075 });
    expect(previewTotals(57075, "53000", "")).toEqual({ subtotal: 57075, discount: 0, shipping: 12500, total: 69575 });
  });

  it("rejects invalid quantities, duplicate variants and unknown codes or payment methods", () => {
    for (const change of [
      { lines: [] }, { lines: [line, line] }, { code: "FREE!" }, { payment: "cash" },
      ...[0, -1, 1.5, "2", Infinity].map((quantity) => ({ lines: [{ ...line, quantity }] })),
    ]) expect(checkoutInput.safeParse({ ...input, ...change }).success).toBe(false);
    const unknown = checkoutInput.parse({ ...input, code: "FREE", savings: 57075 });
    expect(quotePreview(unknown, priceBag(unknown.lines, catalog))).toBeNull();
  });

  it("checks every selection again and blocks the whole bag on missing items or overflow", () => {
    for (const change of [{ size: null }, { color: "black" }, { productId: "gone" }]) {
      expect(priceBag([line, { ...line, ...change }], catalog)).toBeNull();
    }
    const parsed = checkoutInput.parse(input);
    expect(quotePreview(parsed, priceBag(parsed.lines, []))).toBeNull();
    expect(priceBag([{ ...line, quantity: Number.MAX_SAFE_INTEGER }], catalog)).toBeNull();
    expect(previewTotals(Number.MAX_SAFE_INTEGER, "06700", "")).toBeNull();
    expect(priceBag(readLines("[]"), catalog)).toBeNull();
  });

  it("preserves leading zeros, derives the destination from the postal code and validates contact fields", () => {
    const data = deliverySchema.parse({ ...previewContact, phone: "+52 55 0000 0000", state: "Other" });
    expect(data.postalCode).toBe("06700");
    expect(data).not.toHaveProperty("state");
    for (const change of [
      { name: "  " }, { phone: "123" }, { email: "test" }, { street: "" }, { neighborhood: "" },
      { postalCode: "6700" }, { postalCode: "0670A" }, { postalCode: "64000" },
    ]) expect(deliverySchema.safeParse({ ...previewContact, ...change }).success).toBe(false);
    expect(previewTotals(1000, "64000", "")).toBeNull();
  });
});
