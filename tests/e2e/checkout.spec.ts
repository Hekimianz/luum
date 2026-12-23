import { expect, test } from "@playwright/test";

test("a guest can review, edit and complete a sample checkout without losing the bag", async ({ page }) => {
  await page.goto("/tienda/espiral?color=navy-blue");
  await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await page.getByRole("link", { name: "Ver mi bolsa" }).click();
  await page.getByRole("link", { name: "Continuar al pago" }).press("Enter");
  await expect(page).toHaveURL("/checkout");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Datos de entrega");
  const next = page.getByRole("button", { name: "Continuar al pago" });
  await next.click();
  await expect(page.getByLabel("Correo electrónico")).toBeFocused();
  await page.getByRole("button", { name: "Llenar con un ejemplo" }).click();
  const postal = page.getByLabel("Código postal");
  await postal.fill("64000");
  await next.click();
  await expect(postal).toBeFocused();
  await expect(postal).toHaveAccessibleDescription(/Fuera de la cobertura/);
  await postal.fill("06700");
  await next.click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Mercado Pago" })).toBeVisible();
  await expect(page.getByText(/Simulación local/)).toBeVisible();
  await page.getByLabel("Transferencia bancaria").check();
  const coupon = page.getByLabel(/Código de descuento/);
  await coupon.fill("desconocido");
  await coupon.press("Enter");
  await expect(page.getByText(/Código no válido/)).toBeVisible();
  await coupon.fill("demo10");
  await page.getByRole("button", { name: "Aplicar" }).click();
  await page.getByRole("button", { name: "Quitar código" }).click();
  await coupon.fill("DEMO10");
  await coupon.press("Enter");
  const review = page.getByRole("button", { name: "Revisar pedido" });
  await review.click();
  const summary = page.getByRole("complementary");
  await expect(summary.getByText(/Total de prueba.*616\.00/)).toBeVisible();
  await expect(summary.getByText(/Cenote/)).toBeVisible();
  await page.getByRole("button", { name: "Editar entrega" }).click();
  await expect(postal).toHaveValue("06700");
  await postal.fill("53000");
  await next.click();
  await expect(page.getByLabel("Transferencia bancaria")).toBeChecked();
  await review.click();
  await expect(summary.getByText(/Total de prueba.*656\.00/)).toBeVisible();
  await expect(page.getByText(/Naucalpan/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Finalizar prueba" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Prueba completada");
  await expect(page.getByText(/No se hizo ningún cargo/)).toBeVisible();
  await page.getByRole("link", { name: "Volver a la bolsa" }).click();
  await expect(page.getByText(/Subtotal.*590/)).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain("prueba@example.com");
});

test("direct checkout blocks an empty or unavailable bag and invalidates stale reviews across tabs", async ({ page, context }) => {
  await page.goto("/checkout");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu bolsa está vacía");
  const tab = await context.newPage();
  await tab.goto("/tienda/pliegues");
  await tab.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await page.getByRole("button", { name: "Llenar con un ejemplo" }).click();
  await page.getByRole("button", { name: "Continuar al pago" }).click();
  await page.getByRole("button", { name: "Revisar pedido" }).click();
  await expect(page.getByRole("button", { name: "Finalizar prueba" })).toBeVisible();
  await tab.evaluate(() => localStorage.setItem("luum.cart.v1", JSON.stringify([
    { productId: "Pliegues", color: "black", size: "retired", quantity: 1 },
  ])));
  await expect(page.getByRole("link", { name: "Revisar bolsa" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Finalizar prueba" })).toHaveCount(0);
});

test("a payment redirect alone cannot confirm a Mercado Pago order", async ({ page }) => {
  await page.goto("/checkout/retorno?order_id=ORDTSTEXAMPLE&status=approved&collection_status=approved");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No pudimos verificar esta prueba");
  await expect(page.getByRole("link", { name: "Volver a la bolsa" })).toHaveAttribute("href", "/carrito");
});
