import { expect, it } from "vitest";
import { formatPrice } from "./money";

it("formats centavos as Mexican pesos", () => {
  expect(formatPrice(0)).toBe("$0.00");
  expect(formatPrice(5)).toBe("$0.05");
  expect(formatPrice(123456)).toBe("$1,234.56");
});

it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
  "rejects invalid price %s",
  (value) => expect(() => formatPrice(value)).toThrow(),
);
