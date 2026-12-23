import { describe, expect, it } from "vitest";
import { adminInput, readAdminForm } from "./forms";

describe("Instagram order intake", () => {
  function orderForm() {
    const form = new FormData();
    for (const [name, value] of Object.entries({
      kind: "order", id: crypto.randomUUID(), contact: "  @demo ", delivery: " Demo ",
      shipping: "54.09", total_centavos: "1", payment: "paid", channel: "online",
    })) form.set(name, value);
    return form;
  }

  it("preserves the quantity for each line and ignores forged totals and states", () => {
    const form = orderForm();
    const lines = [1, 3].map((quantity) => ({ variant: crypto.randomUUID(), quantity }));
    for (const line of lines) {
      form.append("variant", line.variant);
      form.append("quantity", String(line.quantity));
    }
    expect(adminInput.parse(readAdminForm(form))).toEqual({
      kind: "order", id: form.get("id"), contact: "@demo", delivery: "Demo", shipping: 5409, lines,
    });
  });

  it("rejects empty orders, previews, duplicate variants and non-integer quantities", () => {
    const form = orderForm();
    const valid = () => adminInput.safeParse(readAdminForm(form)).success;
    expect(valid()).toBe(false);
    form.set("variant", "preview-1");
    form.set("quantity", "1");
    expect(valid()).toBe(false);
    const variant = crypto.randomUUID();
    form.set("variant", variant);
    form.set("quantity", "1.5");
    expect(valid()).toBe(false);
    form.set("quantity", "1");
    form.append("variant", variant);
    form.append("quantity", "2");
    expect(valid()).toBe(false);
  });

  it("validates the lot assigned to each order line", () => {
    const form = new FormData();
    const item = crypto.randomUUID();
    const lot = crypto.randomUUID();
    form.set("kind", "pay");
    form.set("order", crypto.randomUUID());
    form.set("lot-" + item, lot);
    expect(adminInput.parse(readAdminForm(form))).toMatchObject({ batches: { [item]: lot } });
    form.set("lot-" + item, "invalid");
    expect(adminInput.safeParse(readAdminForm(form)).success).toBe(false);
  });

  it("requires a reason for failures and a valid task version", () => {
    const failure = { kind: "fail", task: crypto.randomUUID(), version: "2", minutes: "0", grams: "0" };
    expect(adminInput.safeParse(failure).success).toBe(false);
    expect(adminInput.parse({ ...failure, reason: "Demo" })).toMatchObject({ version: 2, grams: 0, minutes: 0 });
    expect(adminInput.safeParse({ ...failure, reason: "Demo", version: "0" }).success).toBe(false);
  });
});
