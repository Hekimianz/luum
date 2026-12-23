import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { previewContact } from "../checkout/preview";

const orders = "https://api.mercadopago.com/v1/orders";
const orderId = z.string().regex(/^ORDTST[A-Z0-9]{1,64}$/);
const amount = z.int().positive();
const receiptSchema = z.object({ id: orderId, reference: z.uuid(), total: amount });
type Receipt = z.infer<typeof receiptSchema>;

export const returnPath = "/checkout/retorno";
export const receiptCookie = "luum_mp_test";

export function testConfig() {
  const token = process.env.MERCADO_PAGO_TEST_ACCESS_TOKEN?.trim();
  const origin = process.env.MERCADO_PAGO_TEST_ORIGIN?.trim();
  const secret = process.env.MERCADO_PAGO_TEST_COOKIE_SECRET?.trim();
  if (!token || !origin || !secret || secret.length < 32 || token === secret) return null;
  if (!URL.canParse(origin)) return null;
  const url = new URL(origin);
  if (url.protocol !== "https:" || origin !== url.origin || !url.hostname.includes(".")) return null;
  return { token, origin, secret };
}

type Config = NonNullable<ReturnType<typeof testConfig>>;

function pesos(centavos: number) {
  const digits = amount.parse(centavos).toString().padStart(3, "0");
  return digits.slice(0, -2) + "." + digits.slice(-2);
}

function sameAmount(value: string, total: number) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return false;
  const [whole, fraction = ""] = value.split(".");
  return whole + "." + fraction.padEnd(2, "0") === pesos(total);
}

function signature(data: string, secret: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

function seal(receipt: Receipt, secret: string) {
  const data = Buffer.from(JSON.stringify(receipt)).toString("base64url");
  return data + "." + signature(data, secret);
}

function readReceipt(value: string, secret: string) {
  const [data, mac, ...extra] = value.split(".");
  if (!data || !mac || extra.length) return null;
  const expected = Buffer.from(signature(data, secret));
  const received = Buffer.from(mac);
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
  return receiptSchema.parse(JSON.parse(Buffer.from(data, "base64url").toString("utf8")));
}

const orderSchema = z.object({
  id: orderId,
  type: z.literal("online"),
  currency: z.literal("MXN"),
  external_reference: z.uuid(),
  total_amount: z.string(),
  live_mode: z.literal(false).optional(),
  status: z.string(),
  status_detail: z.string(),
});

const createdSchema = orderSchema.extend({ checkout_url: z.url() });
const resultSchema = orderSchema.extend({ total_paid_amount: z.string().optional() });

async function request(token: string, id: string, body?: object): Promise<unknown> {
  const response = await fetch(body ? orders : `${orders}/${id}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json", "X-Idempotency-Key": id }),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Mercado Pago test request failed");
  return response.json();
}

// Checkout Pro via Orders. Test and live credentials can share a prefix.
// Only expose a redirect for a matching test order on the Mexican portal.
export async function startTestPayment(config: Config, reference: string, total: number) {
  const returnUrl = config.origin + returnPath;
  const price = pesos(total);
  const response = await request(config.token, z.uuid().parse(reference), {
    type: "online",
    processing_mode: "manual",
    external_reference: reference,
    total_amount: price,
    payer: { email: previewContact.email },
    items: [{ title: "LUUM · Compra de prueba con envío", quantity: 1, unit_price: price }],
    config: { online: {
      success_url: returnUrl,
      pending_url: returnUrl,
      failure_url: returnUrl,
      auto_return: "all",
    } },
  });

  const order = createdSchema.parse(response);
  const url = new URL(order.checkout_url);
  if (
    order.external_reference !== reference || !sameAmount(order.total_amount, total) ||
    order.status !== "created" || url.origin !== "https://www.mercadopago.com.mx" ||
    url.username || url.password || url.pathname !== "/checkout/v1/redirect" ||
    url.searchParams.getAll("order_id").length !== 1 || url.searchParams.get("order_id") !== order.id
  ) throw new Error("Unexpected test checkout");
  return { url: url.href, cookie: seal({ id: order.id, reference, total }, config.secret) };
}

export async function testPaymentStatus(config: Config, cookie: string, returnedId: unknown) {
  const receipt = readReceipt(cookie, config.secret);
  if (!receipt || returnedId !== receipt.id) return "unknown";
  try {
    const order = resultSchema.parse(await request(config.token, receipt.id));
    if (order.id !== receipt.id || order.external_reference !== receipt.reference ||
      !sameAmount(order.total_amount, receipt.total)) return "unknown";
    if (order.status === "processed" && order.status_detail === "accredited" &&
      sameAmount(order.total_paid_amount ?? "", receipt.total)) return "approved";
    if (["created", "processing", "action_required"].includes(order.status)) return "pending";
    if (["failed", "canceled"].includes(order.status)) return "failed";
    return "unknown";
  } catch {
    return "unavailable";
  }
}
