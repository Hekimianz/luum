import { describe, expect, it } from "vitest";
import { adminInput, pesos } from "./forms";
import { balances, visibility } from "./studio";

describe("studio", () => {
  it("converts pesos to centavos without floating point rounding", () => {
    expect(pesos.parse("12.05")).toBe(1205);
    expect(pesos.parse("590")).toBe(59000);
    expect(pesos.parse("5.9")).toBe(590);
    for (const value of ["", "1,000", "2.345", "-1", "5e3", "21474836.48"]) {
      expect(pesos.safeParse(value).success).toBe(false);
    }
  });

  it("guards reserved names and movement quantities", () => {
    for (const name of ["ARENA", " Raiz ", "Cenote", "Obsidiana"]) {
      expect(adminInput.safeParse({ kind: "collection", name }).success).toBe(false);
    }
    const receipt = { id: crypto.randomUUID(), kind: "receive", note: "test", lot: "A", color: "beige", grams: "500" };
    expect(adminInput.parse(receipt)).toMatchObject({ grams: 500 });
    for (const change of [{ grams: "0" }, { grams: "-2" }, { grams: "2.1" }, { color: "sage" }, { lot: " " }]) {
      expect(adminInput.safeParse({ ...receipt, ...change }).success).toBe(false);
    }
  });

  it("sums real lots without assuming a spool count", () => {
    const [beige, brown] = balances([
      { color_id: "beige", physical_grams: 600, reserved_grams: 450 },
      { color_id: "beige", physical_grams: 50, reserved_grams: 0 },
    ]);
    expect(beige).toMatchObject({ physical: 650, reserved: 450, available: 200, lots: 2 });
    expect(brown).toMatchObject({ physical: 0, reserved: 0, available: 0, lots: 0 });
  });

  it("requires visibility across collection, product, variant and matching photo", () => {
    const product = {
      published: true, product_variants: [{ color_id: "black", available: true }],
      product_images: [{ color_id: "beige" }],
    };
    expect(visibility(product, true)).toBe("Falta variante con foto");
    product.product_images.push({ color_id: "black" });
    expect(visibility(product, true)).toBe("En tienda");
    expect(visibility(product, false)).toBe("Colección oculta");
    expect(visibility({ ...product, published: false }, true)).toBe("Borrador");
  });
});
