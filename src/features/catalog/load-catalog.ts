import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Design } from "./catalog";
import { filament } from "./materials";

export async function loadCatalog(productIds?: string[]): Promise<Design[] | null> {
  const client = await createServerSupabase();
  if (!client) return [];

  const query = client
    .from("products")
    .select(`
      id, name, description, collections!inner(name),
      product_variants!inner(color_id, size_label, price_centavos, dimensions, manufacturing_days),
      product_images!inner(color_id, position, object_path, alt)
    `)
    // Administrators can also read drafts under RLS. Keep storefront results identical.
    .eq("published", true)
    .eq("collections.published", true)
    .eq("product_variants.available", true)
    .order("position")
    .order("name");

  if (productIds) query.in("id", productIds);
  const { data, error } = await query.abortSignal(AbortSignal.timeout(5000));

  if (error) {
    console.error("Catalog query failed", error.code);
    return null;
  }

  const bucket = client.storage.from("catalog-photos");
  return data.flatMap((product) => {
    const photos = product.product_images.sort((a, b) => a.position - b.position);
    const options = product.product_variants.flatMap((variant) => {
      const tone = filament.colors.find(({ id }) => id === variant.color_id);
      const [photo, ...additional] = photos.filter(({ color_id }) => color_id === variant.color_id);
      if (!tone || !photo) return [];
      return [{
        tone,
        image: bucket.getPublicUrl(photo.object_path).data.publicUrl,
        alt: photo.alt,
        additionalPhotos: additional.map(({ object_path, alt }) => ({
          image: bucket.getPublicUrl(object_path).data.publicUrl,
          alt,
        })),
        price: variant.price_centavos,
        size: variant.size_label,
        dimensions: variant.dimensions,
        manufacturingDays: variant.manufacturing_days,
      }];
    });
    if (!options.length) return [];
    options.sort((a, b) => a.price - b.price || a.size.localeCompare(b.size, "es-MX"));
    return [{
      id: product.id,
      title: product.name,
      collection: product.collections.name,
      note: product.description,
      options,
    }];
  });
}
