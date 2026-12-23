import { expect, test } from "@playwright/test";

test("the home quick view opens the selected finish on the product page", async ({ page }) => {
  await page.goto("/#macetas");
  await page.getByRole("button", { name: "Ver detalle de Espiral" }).click();
  const quickView = page.getByRole("dialog");
  await quickView.getByRole("button", { name: "Cenote" }).click();
  await quickView.getByRole("link", { name: "Ver producto" }).click();
  await expect(page).toHaveURL("/tienda/espiral?color=navy-blue");
  const product = page.getByRole("article");
  await expect(product.getByRole("heading", { name: "Espiral" })).toBeVisible();
  await expect(product.getByRole("img")).toHaveAttribute("alt", /en tono Cenote$/);
  await expect(product.getByRole("button", { name: "Agregar a la bolsa" })).toBeEnabled();
  await expect(product.getByText("Ventas próximamente")).toBeVisible();
  await expect(product.getByText("Tamaño")).toHaveCount(0);
  await product.getByText("Material y fabricación").press("Enter");
  await expect(product.getByText(/con PLA de acabado mate/)).toBeVisible();
  await product.getByRole("link", { name: "Detrás del diseño" }).press("Enter");
  await expect(page.locator("#diseno")).toBeInViewport();
  await expect(page.locator("#diseno")).toContainText("Espiral en Arena");
  await expect(page.locator("#diseno").getByText(/Las hojas de una roseta/)).toBeVisible();
  await page.getByRole("link", { name: /Pliegues/ }).click();
  await expect(page.getByRole("heading", { name: "Pliegues" })).toBeVisible();
});

test("editorial pictures keep their finish and the gallery works with the keyboard", async ({ page, isMobile }) => {
  await page.goto("/tienda/pliegues?color=black");
  const product = page.getByRole("article");
  const texture = product.getByRole("button", { name: "Textura · Raíz" });
  if (!isMobile) {
    await product.getByRole("button", { name: "Foto siguiente" }).click();
    await expect(texture).toHaveAttribute("aria-pressed", "true");
    await product.getByRole("button", { name: "Foto anterior" }).click();
    await expect(texture).toHaveAttribute("aria-pressed", "false");
  }
  await texture.click();
  await expect(product.getByRole("img")).toHaveAttribute("alt", /borde ondulado.*Raíz$/);
  const zoom = product.getByRole("button", { name: "Ampliar imagen de Pliegues" });
  await zoom.press("Enter");
  const viewer = page.getByRole("dialog");
  await expect(viewer.getByRole("img")).toHaveAttribute("alt", /borde ondulado.*Raíz$/);
  const magnify = viewer.getByRole("button", { name: "Ver de cerca" });
  await magnify.press("Enter");
  await expect(magnify).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(magnify).toHaveAttribute("aria-pressed", "false");
  await expect(viewer.getByRole("img")).toHaveAttribute("alt", /peperomia.*Raíz$/);
  await viewer.getByRole("button", { name: "Foto siguiente" }).click();
  await expect(viewer.getByRole("img")).toHaveAttribute("alt", /en tono Obsidiana$/);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(zoom).toBeFocused();
  await expect(product.getByRole("img")).toHaveAttribute("alt", /peperomia.*Raíz$/);
  await product.getByRole("button", { name: "Arena", exact: true }).click();
  await expect(page).toHaveURL("/tienda/pliegues?color=beige");
  await expect(product.getByRole("img")).toHaveAttribute("alt", /en tono Arena$/);
  await page.reload();
  await expect(product.getByRole("button", { name: "Arena", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(texture).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("unknown colors and unknown products are handled explicitly", async ({ page }) => {
  await page.goto("/tienda/anillos?color=unknown");
  await expect(page.getByText(/Ese color no está disponible/)).toBeVisible();
  await expect(page.getByRole("article").getByRole("img")).toHaveAttribute("alt", /en tono Cenote$/);
  await page.goto("/tienda/inexistente");
  await expect(page.getByRole("heading", { name: "Maceta no disponible" })).toBeVisible();
  await page.getByRole("link", { name: "Volver a la tienda" }).click();
  await expect(page).toHaveURL("/tienda");
});

test("product quantities show a subtotal and add to the chosen finish", async ({ page }) => {
  await page.goto("/tienda/anillos");
  const product = page.getByRole("article");
  const plus = product.getByRole("button", { name: "Sumar una pieza" });
  const minus = product.getByRole("button", { name: "Restar una pieza" });
  const add = product.getByRole("button", { name: "Agregar a la bolsa" });
  const bag = page.getByRole("dialog", { name: "Tu bolsa" });
  await expect(minus).toBeDisabled();
  await plus.click();
  await product.getByRole("button", { name: "Raíz", exact: true }).click();
  await expect(product.getByText("Subtotal $1,040.00 MXN")).toBeVisible();
  await add.click();
  await expect(bag.getByText("2 piezas")).toBeVisible();
  await expect(bag.getByRole("img")).toHaveAttribute("alt", /en tono Raíz$/);
  await bag.getByRole("button", { name: "Cerrar bolsa" }).click();
  await expect(minus).toBeDisabled();
  await plus.press("Enter");
  await add.press("Enter");
  await expect(bag.getByText("4 piezas")).toBeVisible();
  await expect(bag.getByRole("listitem")).toHaveCount(1);
  await expect(bag.getByText(/Subtotal.*2,080/)).toBeVisible();
});
