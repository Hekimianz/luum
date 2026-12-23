// Test fixtures only. Never use these destinations, prices or codes for sales.
const city = { state: "Ciudad de México", shipping: 8500 };
const metro = { state: "Estado de México", shipping: 12500 };
const destinations = [
  { postalCode: "01000", municipality: "Álvaro Obregón", ...city },
  { postalCode: "03100", municipality: "Benito Juárez", ...city },
  { postalCode: "06000", municipality: "Cuauhtémoc", ...city },
  { postalCode: "06700", municipality: "Cuauhtémoc", ...city },
  { postalCode: "53000", municipality: "Naucalpan de Juárez", ...metro },
  { postalCode: "54000", municipality: "Tlalnepantla de Baz", ...metro },
];

export function previewDestination(postalCode: string) {
  return destinations.find((entry) => entry.postalCode === postalCode);
}

export const previewContact = {
  name: "Luz Ejemplo",
  email: "prueba@example.com",
  phone: "5500000000",
  postalCode: "06700",
  neighborhood: "Roma Norte",
  street: "Calle de muestra 12",
  interior: "",
};

export const previewCoupon = "DEMO10";

export function previewTotals(subtotal: number, postalCode: string, code: string, savings?: number) {
  const destination = previewDestination(postalCode);
  if (!destination) return null;
  const discount = !code ? 0 : code === previewCoupon ? Math.round(subtotal / 10) : savings;
  if (discount === undefined || !Number.isSafeInteger(discount) || discount < 0 || discount > subtotal) return null;
  const { shipping } = destination;
  const total = subtotal - discount + shipping;
  if (!Number.isSafeInteger(total)) return null;
  return { subtotal, shipping, discount, total };
}
