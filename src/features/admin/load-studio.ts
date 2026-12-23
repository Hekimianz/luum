import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { visibility } from "./studio";

export type StudioClient = SupabaseClient<Database>;

export async function loadStudio(client: StudioClient, historyPage: number) {
  const pageSize = 15;
  const offset = historyPage * pageSize;
  const [collections, products, batches, history, reservations] = await Promise.all([
    client.from("collections").select("*").order("name"),
    client.from("products").select("*, product_variants(*, variant_production(*)), product_images(*)")
      .order("name").order("size_label", { referencedTable: "product_variants" })
      .order("position", { referencedTable: "product_images" }),
    client.from("filament_batches").select("*").order("lot"),
    client.from("filament_movements").select("*", { count: "exact" })
      .order("created_at", { ascending: false }).order("id").range(offset, offset + pageSize - 1),
    client.from("open_filament_reservations").select("*").order("created_at"),
  ]);
  if (collections.error || products.error || batches.error || history.error || reservations.error) return null;
  const bucket = client.storage.from("catalog-photos");
  return {
    collections: collections.data,
    products: products.data.map((product) => {
      const collection = collections.data.find(({ id }) => id === product.collection_id);
      return {
        ...product, collection, status: visibility(product, !!collection?.published),
        product_images: product.product_images.map((photo) => ({
          ...photo, url: bucket.getPublicUrl(photo.object_path).data.publicUrl,
        })),
      };
    }),
    batches: batches.data,
    movements: history.data,
    hasMore: (history.count ?? 0) > offset + pageSize,
    reservations: reservations.data,
  };
}

export type Studio = NonNullable<Awaited<ReturnType<typeof loadStudio>>>;
export type Product = Studio["products"][number];
