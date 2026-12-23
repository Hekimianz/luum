import { describe, expect, it } from "vitest";
import { browse, initialFilters, productLink, selectOption, type Design } from "./catalog";
import { filament } from "./materials";

const [arena, raiz] = filament.colors;
const demo: [Design, Design] = [
  {
    id: "1", title: "Demo B", collection: "Demo Norte", note: "",
    options: [
      { tone: raiz, price: 15090, size: "M", image: "b.webp", alt: "Demo" },
      { tone: arena, price: 12000, size: "S", image: "a.webp", alt: "Demo" },
    ],
  },
  {
    id: "2", title: "Demo A", collection: "Demo Sur", note: "",
    options: [{ tone: arena, price: 13500, size: "M", image: "c.webp", alt: "Demo" }],
  },
];

describe("catalog browsing", () => {
  it("uses the homepage tone as a preference without excluding other options or designs", () => {
    const results = browse(demo, initialFilters, raiz.id);
    expect(results).toHaveLength(2);
    expect(results[0]?.first.tone).toBe(raiz);
    expect(results[0]?.options).toHaveLength(2);
    expect(results[1]?.first.tone).toBe(arena);
  });

  it("applies size and price to a single option", () => {
    expect(browse(demo, { ...initialFilters, collection: "Demo Norte", size: "M", maxPrice: "15089" })).toEqual([]);
    const results = browse(demo, { ...initialFilters, size: "M", maxPrice: "15090", collection: "Demo Norte" });
    expect(results).toHaveLength(1);
    expect(results[0]?.first).toMatchObject({ price: 15090, image: "b.webp" });
  });

  it("searches Spanish names without requiring accents or exact case", () => {
    const accented = [{ ...demo[0], title: "Demo Pétalo" }];
    expect(browse(accented, { ...initialFilters, search: " PETALO   Demo " })[0]?.options).toHaveLength(2);
    expect(browse(demo, { ...initialFilters, search: "sur" })[0]?.title).toBe("Demo A");
  });

  it("sorts by name or lowest matching price without changing the source", () => {
    const ids = (order: string) => browse(demo, { ...initialFilters, order }).map(({ id }) => id);
    expect(ids("name")).toEqual(["2", "1"]);
    expect(ids("low")).toEqual(["1", "2"]);
    expect(ids("high")).toEqual(["2", "1"]);
    expect(demo[0]?.options[0]?.tone).toBe(raiz);
  });
});

describe("product detail", () => {
  it("keeps the matched finish and size in the product URL", () => {
    const [sample] = demo;
    const item = selectOption(sample, raiz.id, "M");
    if (!item) throw new Error("Missing variant");
    expect(productLink(sample, item)).toBe("/tienda/1?color=earth-brown&talla=M");
    expect(productLink(sample, { ...item, size: null })).toBe("/tienda/1?color=earth-brown");
  });

  it("selects an available variant without mixing sizes or finishes", () => {
    const [sample] = demo;
    expect(selectOption(sample, arena.id, "M")).toMatchObject({ tone: arena, size: "S", price: 12000 });
    expect(selectOption(sample, "invalid")).toBe(sample.options[0]);
    expect(selectOption({ ...sample, options: [] })).toBeUndefined();
  });
});
