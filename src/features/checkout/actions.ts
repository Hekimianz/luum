"use server";

import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { shopPreview } from "@/components/storefront/studies";
import { publishedIds, type CartLine } from "@/features/cart/cart";
import { loadCatalog } from "@/features/catalog/load-catalog";
import { receiptCookie, returnPath, startTestPayment, testConfig } from "@/features/payments/mercado-pago";
import { checkoutInput, checkoutLines, priceBag, quotePreview, reviewSnapshot } from "./checkout";
import { previewCoupon } from "./preview";
import { createServerSupabase } from "@/lib/supabase/server";

async function previewCatalog(lines: CartLine[]) {
  const ids = publishedIds(lines);
  const published = ids.length ? await loadCatalog(ids) : [];
  return published && [...shopPreview, ...published];
}

export async function loadCheckout(lines: CartLine[]) {
  const parsed = checkoutLines.safeParse(lines);
  if (!parsed.success) return null;
  const catalog = await previewCatalog(parsed.data);
  if (!catalog) throw new Error("Catalog unavailable");
  const bag = priceBag(parsed.data, catalog);
  return bag && { bag, sandbox: !!testConfig() };
}

// Read-only. Even a published product can only be used in a simulation here.
export async function checkPreview(request: unknown) {
  const parsed = checkoutInput.safeParse(request);
  if (!parsed.success) return { status: "invalid" } as const;
  const catalog = await previewCatalog(parsed.data.lines);
  if (!catalog) return { status: "retry" } as const;
  const bag = priceBag(parsed.data.lines, catalog);
  if (!bag) return { status: "unavailable" } as const;
  const { code } = parsed.data;
  let savings: number | undefined;
  if (code && code !== previewCoupon) {
    const client = await createServerSupabase();
    if (!client || bag.subtotal > 2147483647) return { status: "coupon" } as const;
    const result = await client.rpc("discount_quote", { p_code: code, p_subtotal: bag.subtotal });
    if (result.error) return { status: "retry" } as const;
    if (!result.data) return { status: "coupon" } as const;
    savings = result.data;
  }
  const quote = quotePreview(parsed.data, bag, savings);
  if (!quote) return { status: "unavailable" } as const;
  return { status: "preview", ...quote, attempt: randomUUID() } as const;
}

export async function openTestPortal(request: unknown, attempt: string, reviewed: string) {
  const config = testConfig();
  if (!config || !z.uuid().safeParse(attempt).success || (await headers()).get("origin") !== config.origin) {
    return { status: "configuration" } as const;
  }
  const quote = await checkPreview(request);
  if (quote.status !== "preview") return quote;
  if (quote.payment !== "mercadoPago" || reviewed !== reviewSnapshot(quote.bag, quote.totals.total)) {
    return { status: "unavailable" } as const;
  }
  try {
    const result = await startTestPayment(config, attempt, quote.totals.total);
    (await cookies()).set(receiptCookie, result.cookie, {
      httpOnly: true, secure: true, sameSite: "lax", path: returnPath, maxAge: 86400,
    });
    return { status: "redirect", url: result.url } as const;
  } catch {
    return { status: "providerError" } as const;
  }
}
