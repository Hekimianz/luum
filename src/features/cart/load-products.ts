"use server";

import { z } from "zod";
import { loadCatalog } from "@/features/catalog/load-catalog";

export async function loadCartProducts(ids: string[]) {
  const result = z.array(z.uuid()).safeParse(ids);
  if (!result.success || result.data.length === 0) return [];
  return loadCatalog(result.data);
}
