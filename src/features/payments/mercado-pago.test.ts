import { randomUUID } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startTestPayment, testConfig, testPaymentStatus } from "./mercado-pago";

vi.mock("server-only", () => ({}));

const config = { token: randomUUID(), origin: "https://preview.example.com", secret: randomUUID() };
const attempt = randomUUID();
const id = "ORDTSTEXAMPLE123";
const created = {
  id,
  type: "online",
  external_reference: attempt,
  currency: "MXN",
  total_amount: "616.05",
  status: "created",
  status_detail: "created",
  checkout_url: `https://www.mercadopago.com.mx/checkout/v1/redirect?order_id=${id}`,
};
const approved = { ...created, status: "processed", status_detail: "accredited", total_paid_amount: "616.05" };

function mockApi() {
  const api = vi.fn<typeof fetch>();
  vi.stubGlobal("fetch", api);
  return api;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Mercado Pago test portal", () => {
  it("requires a separate cookie secret and a fixed HTTPS origin", () => {
    vi.stubEnv("MERCADO_PAGO_TEST_ACCESS_TOKEN", config.token);
    vi.stubEnv("MERCADO_PAGO_TEST_COOKIE_SECRET", "");
    vi.stubEnv("MERCADO_PAGO_TEST_ORIGIN", config.origin);
    expect(testConfig()).toBeNull();
    vi.stubEnv("MERCADO_PAGO_TEST_COOKIE_SECRET", config.secret);
    expect(testConfig()).toEqual(config);
    for (const invalid of ["http://preview.example.com", "https://user@preview.example.com", "https://example.com/abc"]) {
      vi.stubEnv("MERCADO_PAGO_TEST_ORIGIN", invalid);
      expect(testConfig()).toBeNull();
    }
  });

  it("reuses the attempt after a provider outage and sends exact pesos and a fixed return URL", async () => {
    const api = mockApi()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(created));
    await expect(startTestPayment(config, attempt, 61605)).rejects.toThrow();
    const result = await startTestPayment(config, attempt, 61605);
    expect(result.url).toBe(created.checkout_url);
    expect(JSON.stringify(result)).not.toContain(config.token);
    for (const [url, options] of api.mock.calls) {
      expect(url).toBe("https://api.mercadopago.com/v1/orders");
      expect(options?.headers).toMatchObject({ "X-Idempotency-Key": attempt, Authorization: "Bearer " + config.token });
      expect(JSON.parse(String(options?.body))).toMatchObject({
        type: "online", processing_mode: "manual", total_amount: "616.05", external_reference: attempt,
        items: [{ quantity: 1, unit_price: "616.05" }],
        config: { online: { success_url: config.origin + "/checkout/retorno", auto_return: "all" } },
      });
    }
  });

  it("never redirects to a live, mismatched or untrusted checkout", async () => {
    const api = mockApi();
    for (const change of [
      { id: "ORDLIVE", checkout_url: created.checkout_url.replace(id, "ORDLIVE") },
      { live_mode: true }, { currency: "ARS" }, { external_reference: randomUUID() }, { total_amount: "1.00" },
      { checkout_url: created.checkout_url.replace(".mx", ".mx.example.org") },
      { checkout_url: created.checkout_url + "&order_id=ORDLIVE" },
      { checkout_url: created.checkout_url.replace(id, "ORDTSTOTHER") },
    ]) {
      api.mockResolvedValueOnce(Response.json({ ...created, ...change }));
      await expect(startTestPayment(config, attempt, 61605)).rejects.toThrow();
    }
  });

  it("verifies the browser receipt before querying the API and only accepts an exact accredited payment", async () => {
    const api = mockApi().mockResolvedValueOnce(Response.json(created));
    const { cookie } = await startTestPayment(config, attempt, 61605);
    expect(await testPaymentStatus(config, "bad." + cookie, id)).toBe("unknown");
    expect(await testPaymentStatus(config, cookie, "ORDTSTOTHER")).toBe("unknown");
    expect(await testPaymentStatus({ ...config, secret: randomUUID() }, cookie, id)).toBe("unknown");
    expect(api).toHaveBeenCalledTimes(1);
    for (const [change, expected] of [
      [{}, "approved"], [{ status: "processing" }, "pending"], [{ status: "failed" }, "failed"],
      [{ status: "canceled" }, "failed"], [{ status_detail: "partially_refunded" }, "unknown"],
      [{ external_reference: randomUUID() }, "unknown"], [{ currency: "USD" }, "unavailable"],
      [{ total_paid_amount: "616.04" }, "unknown"], [{ total_amount: "616.04" }, "unknown"],
      [{ id: "ORDTSTOTHER" }, "unknown"],
    ] as const) {
      api.mockResolvedValueOnce(Response.json({ ...approved, ...change }));
      expect(await testPaymentStatus(config, cookie, id)).toBe(expected);
    }
    api.mockRejectedValueOnce(new Error("timeout"));
    expect(await testPaymentStatus(config, cookie, id)).toBe("unavailable");
    expect(api).toHaveBeenLastCalledWith(`https://api.mercadopago.com/v1/orders/${id}`, expect.objectContaining({ method: "GET" }));
  });
});
