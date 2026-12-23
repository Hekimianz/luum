import { describe, expect, it } from "vitest";
import { adminInput, reportDates } from "../admin/forms";
import { availability, estimateSavings } from "./discount";

const form = {
  kind: "discount", code: " maceta-10 ", mode: "percent", amount: "10.25", minimum: "50.05",
  active: "on", start: "2026-12-23", end: "2026-12-31",
};
const rule = {
  kind: "percent" as const, amount: 1000, code: "TEST10", active: true,
  starts_on: form.start, ends_on: form.end, minimum_centavos: 10000,
};

describe("discount management", () => {
  it("parses percentage points and pesos as exact hundredths", () => {
    expect(adminInput.parse(form)).toMatchObject({ amount: 1025, minimum: 5005, code: "MACETA-10", active: true });
    expect(adminInput.parse({ ...form, mode: "fixed", amount: "155.99", end: "" }))
      .toMatchObject({ amount: 15599, end: null });
  });
  it("rejects reserved or malformed codes, invalid dates and impossible amounts", () => {
    for (const invalid of [
      { code: "demo10" }, { code: "BAD!" }, { amount: "0" }, { amount: "100.01" },
      { minimum: "-10" }, { start: "2026-12-32" }, { end: "2026-12-22" },
    ]) expect(adminInput.safeParse({ ...form, ...invalid }).success).toBe(false);
  });
  it("includes both dates and allows pausing a promotion", () => {
    expect(availability(rule, form.start)).toBe("Activo");
    expect(availability(rule, form.end)).toBe("Activo");
    expect(availability(rule, "2026-12-22")).toBe("Programado");
    expect(availability(rule, "2027-01-01")).toBe("Vencido");
    expect(availability({ ...rule, active: false }, form.end)).toBe("Pausado");
  });
  it("mirrors the database minimum, rounding and cap", () => {
    expect(estimateSavings(rule, 9999)).toBe(0);
    expect(estimateSavings(rule, 10000)).toBe(1000);
    expect(estimateSavings(rule, 12005)).toBe(1201);
    expect(estimateSavings({ ...rule, kind: "fixed", amount: 40000 }, 12005)).toBe(12005);
  });
});

describe("customers and sales", () => {
  it("normalizes handles and optional customer information", () => {
    const profile = { kind: "customer", instagram: " @LuUm.Test ", name: " Demo ", phone: "", email: "", notes: "" };
    expect(adminInput.parse(profile)).toMatchObject({ instagram: "luum.test", name: "Demo", phone: null, email: null });
    for (const invalid of [{ instagram: "@" }, { instagram: "name url" }, { email: "test" }]) {
      expect(adminInput.safeParse({ ...profile, ...invalid }).success).toBe(false);
    }
  });
  it("accepts open-ended and single-day reports without accepting reversed dates", () => {
    expect(reportDates.parse({ from: "", until: form.end })).toEqual({ from: null, until: form.end });
    expect(reportDates.safeParse({ from: form.start, until: form.start }).success).toBe(true);
    expect(reportDates.safeParse({ from: form.end, until: form.start }).success).toBe(false);
  });
});
