import { expect, test } from "@playwright/test";

test("the bag keeps variants separate, updates quantities and restores focus", async ({ page }) => {
  await page.goto("/tienda/espiral?color=earth-brown");
  const add = page.getByRole("button", { name: "Agregar a la bolsa" });
  const bag = page.getByRole("dialog", { name: "Tu bolsa" });
  const rows = bag.getByRole("listitem");
  await add.press("Enter");
  await expect(bag).toBeVisible();
  await expect(bag.getByRole("button", { name: "Cerrar bolsa" })).toBeFocused();
  await expect(rows.first().getByRole("img")).toHaveAttribute("alt", /en tono Raíz$/);
  await expect(bag.getByRole("button", { name: "Restar una pieza" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(add).toBeFocused();
  await add.click();
  await expect(rows).toHaveCount(1);
  await expect(bag.getByText("2 piezas")).toBeVisible();
  await expect(bag.getByText("$590.00 c/u")).toBeVisible();
  await expect(bag.getByText(/Subtotal.*1,180/)).toBeVisible();
  await bag.getByRole("button", { name: "Seguir explorando" }).click();
  await page.getByRole("group", { name: "Color de Espiral" }).getByRole("button", { name: "Cenote" }).click();
  await add.click();
  await expect(rows).toHaveCount(2);
  await expect(rows.first().getByRole("img")).toHaveAttribute("alt", /en tono Cenote$/);
  await expect(bag.getByText(/Subtotal.*1,770/)).toBeVisible();
  await rows.last().getByRole("button", { name: "Restar una pieza" }).click();
  await expect(bag.getByText(/Subtotal.*1,180/)).toBeVisible();
  await bag.getByRole("link", { name: "Ver mi bolsa" }).click();
  await expect(page).toHaveURL("/carrito");
  await expect(bag).toBeHidden();
  await page.reload();
  const cart = page.getByRole("main");
  await expect(cart.getByRole("link", { name: "Continuar al pago" })).toHaveAttribute("href", "/checkout");
  await expect(cart.getByText(/Precios de muestra/)).toBeVisible();
  await expect(cart.getByRole("listitem")).toHaveCount(2);
  await cart.getByRole("button", { name: /Eliminar Espiral · Raíz/ }).click();
  await expect(cart.getByText(/Subtotal.*590/)).toBeVisible();
  await cart.getByRole("button", { name: "Deshacer" }).click();
  await expect(cart.getByRole("listitem").last().getByRole("img")).toHaveAttribute("alt", /en tono Raíz$/);
  await expect(cart.getByText(/Subtotal.*1,180/)).toBeVisible();
  await cart.getByRole("button", { name: /Eliminar Espiral · Raíz/ }).click();
  await cart.getByRole("button", { name: "Sumar una pieza" }).click();
  await expect(page.getByRole("button", { name: "Abrir bolsa, 2 piezas" })).toBeVisible();
  await cart.getByRole("link", { name: "Espiral" }).click();
  await expect(page).toHaveURL("/tienda/espiral?color=navy-blue");
  await page.getByRole("button", { name: "Abrir bolsa, 2 piezas" }).click();
  await bag.getByRole("button", { name: /Eliminar Espiral/ }).click();
  await expect(bag.getByText("Tu bolsa está vacía")).toBeVisible();
  await bag.getByRole("button", { name: "Deshacer" }).click();
  await expect(rows.first().getByRole("img")).toHaveAttribute("alt", /en tono Cenote$/);
  await expect(bag.getByText("2 piezas")).toBeVisible();
  await bag.getByRole("button", { name: /Eliminar Espiral/ }).click();
  await bag.getByRole("link", { name: "Explorar macetas" }).click();
  await expect(page).toHaveURL("/tienda");
  await expect(page.getByRole("button", { name: "Abrir bolsa, 0 piezas" })).toBeVisible();
});

test("the empty bag links to the shop and stays in sync between tabs", async ({ page, context }) => {
  await page.goto("/carrito");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tu bolsa está vacía");
  const illustration = page.locator("main img");
  await expect(illustration).toBeVisible();
  await illustration.evaluate((image: HTMLImageElement) => image.decode());
  await expect(page.getByRole("link", { name: "Explorar macetas" })).toHaveAttribute("href", "/tienda");
  const product = await context.newPage();
  await product.goto("/tienda/anillos");
  await product.getByRole("button", { name: "Agregar a la bolsa" }).click();
  await expect(page.getByRole("main").getByText(/Subtotal.*520/)).toBeVisible();
  await product.close();
  await page.reload();
  await expect(page.getByRole("main").getByRole("img")).toHaveAttribute("alt", /Cenote$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("an unavailable finish cannot be replaced or included in the subtotal", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("luum.cart.v1", JSON.stringify([
    { productId: "Espiral", size: "unknown", color: "black", quantity: 1, price: 50000 },
    { productId: "10000000-0000-4000-8000-000000000123", size: "M", color: "beige", quantity: 1 },
    { productId: "Pliegues", size: null, color: "earth-brown", quantity: 2, price: 1 },
  ])));
  await page.goto("/carrito");
  await expect(page.getByText("Ya no está disponible")).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Continuar al pago" })).toBeDisabled();
  await expect(page.getByText(/Subtotal.*900/)).toBeVisible();
  await page.getByRole("button", { name: /Eliminar Espiral/ }).click();
  await page.getByRole("button", { name: /Eliminar Maceta/ }).click();
  await expect(page.getByText(/excluye/)).toBeHidden();
});

test("storage restrictions still allow a temporary bag", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Disabled"); } });
  });
  await page.goto("/tienda/pliegues");
  await page.getByRole("button", { name: "Agregar a la bolsa" }).click();
  const bag = page.getByRole("dialog");
  await expect(bag.getByRole("status")).toContainText("durante la visita");
  await bag.getByRole("link", { name: "Ver mi bolsa" }).click();
  await expect(page.getByRole("main").getByText(/Subtotal.*450/)).toBeVisible();
});
