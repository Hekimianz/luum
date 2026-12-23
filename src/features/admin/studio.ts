import { filament } from "../catalog/materials";
import type { Enums, Tables } from "@/types/database";

export const operations = {
  receive: "Entrada", consume: "Consumo", waste: "Merma",
  reserve: "Reserva", release: "Liberación", use_reserved: "Consumo de reserva",
} satisfies Record<Enums<"filament_operation">, string>;

export function balances(batches: Pick<Tables<"filament_batches">, "color_id" | "physical_grams" | "reserved_grams">[]) {
  return filament.colors.map((tone) => {
    const lots = batches.filter((batch) => batch.color_id === tone.id);
    const physical = lots.reduce((sum, batch) => sum + batch.physical_grams, 0);
    const reserved = lots.reduce((sum, batch) => sum + batch.reserved_grams, 0);
    return { tone, physical, reserved, available: physical - reserved, lots: lots.length };
  });
}

export function saleableColors(product: {
  product_variants: Pick<Tables<"product_variants">, "available" | "color_id">[];
  product_images: Pick<Tables<"product_images">, "color_id">[];
}) {
  return filament.colors.filter((tone) =>
    product.product_variants.some((variant) => variant.available && variant.color_id === tone.id) &&
    product.product_images.some((photo) => photo.color_id === tone.id));
}

export function visibility(product: Parameters<typeof saleableColors>[0] & { published: boolean }, collectionPublished: boolean) {
  if (!product.published) return "Borrador";
  if (!collectionPublished) return "Colección oculta";
  if (!saleableColors(product).length) return "Falta variante con foto";
  return "En tienda";
}

export function grams(value: number) {
  return value.toLocaleString("es-MX") + " g";
}

export function colorName(id: string) {
  return filament.colors.find((tone) => tone.id === id)?.name ?? id;
}
