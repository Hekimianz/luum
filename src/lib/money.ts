import { z } from "zod";

export const priceInCentavos = z.int().nonnegative();

const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
});

export function formatPrice(centavos: number) {
  return mxn.format(priceInCentavos.parse(centavos) / 100);
}
