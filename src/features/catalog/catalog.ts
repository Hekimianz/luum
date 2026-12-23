import type { StaticImageData } from "next/image";
import { filament } from "./materials";

export type ProductPhoto = {
  image: StaticImageData | string;
  alt: string;
};

export type Option = ProductPhoto & {
  tone: (typeof filament.colors)[number];
  additionalPhotos?: ProductPhoto[];
  size: string | null;
  dimensions?: string | null;
  manufacturingDays?: number | null;
  price: number | null;
};

export type Design = {
  id: string;
  title: string;
  summary?: string;
  note: string;
  collection: string | null;
  options: Option[];
};

export function productSlug(design: Design) {
  // Preview IDs are the three Spanish study names. Published IDs are stable UUIDs.
  return design.id.toLowerCase();
}

export function productLink(design: Design, option: Option) {
  const query = new URLSearchParams({ color: option.tone.id });
  if (option.size) query.set("talla", option.size);
  return `/tienda/${productSlug(design)}?${query}` as const;
}

export function selectOption(design: Design, color?: string, size?: string) {
  const matching = design.options.filter(({ tone }) => tone.id === color);
  return matching.find((option) => option.size === size) ?? matching[0] ?? design.options[0];
}

export const initialFilters = {
  search: "",
  collection: "",
  size: "",
  maxPrice: "",
  order: "",
};

export type Filters = typeof initialFilters;

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLocaleLowerCase("es-MX");
}

export function browse(designs: Design[], filters: Filters, preferredTone?: Option["tone"]["id"]) {
  const terms = normalize(filters.search).split(/\s+/);
  const matches = designs.flatMap((design) => {
    if (filters.collection && design.collection !== filters.collection) return [];

    const options = design.options.filter(({ price, size }) => {
      if (filters.size && size !== filters.size) return false;
      if (filters.maxPrice && (price === null || price > Number(filters.maxPrice))) return false;
      const text = normalize([design.title, design.collection, size].join(" "));
      return terms.every((term) => text.includes(term));
    });
    // The card and its detail must describe the same matching variant.
    options.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    const first = options.find(({ tone }) => tone.id === preferredTone) ?? options[0];
    return first ? [{ ...design, options, first }] : [];
  });

  if (filters.order === "name") {
    matches.sort((a, b) => a.title.localeCompare(b.title, "es-MX"));
  } else if (filters.order === "low" || filters.order === "high") {
    const direction = filters.order === "low" ? 1 : -1;
    matches.sort((a, b) => direction * ((a.first.price ?? 0) - (b.first.price ?? 0)));
  }
  return matches;
}
