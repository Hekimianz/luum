import { expect, test } from "@playwright/test";

test("the homepage loads the correct cover and all editorial images", async ({ page, isMobile }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Diseño con raíces." })).toBeVisible();
  await expect(page.getByRole("banner").getByAltText("LUUM")).toBeVisible();
  const cover = page.getByAltText(/Concepto de dos macetas/);
  await expect(cover).toBeVisible();
  expect(await cover.evaluate((img) => (img as HTMLImageElement).currentSrc))
    .toContain(isMobile ? "mobile." : "hero.");

  for (const image of await page.getByRole("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Volver arriba" }).click();
  await expect(page.getByRole("banner")).toBeInViewport();
});

test("the name story distinguishes the brand from the Yucatec Maya word", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await page.getByRole("link", { name: "El nombre" }).click();
  await expect(page).toHaveURL(/#nombre$/);
  const story = page.getByRole("region", { name: "La tierra en nuestro nombre" });
  await expect(story).toBeInViewport();
  await expect(story.locator('[lang="yua"]')).toHaveText("lu’um");
  await expect(story).toContainText("maya yucateco");
  await expect(story).toContainText("«tierra»");
});

test("visitors can open and close every concept with the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explorar macetas" }).click();
  await expect(page).toHaveURL(/#macetas$/);
  for (const name of ["Espiral", "Pliegues", "Anillos"]) {
    const trigger = page.getByRole("button", { name: `Ver detalle de ${name}` });
    await page.keyboard.press("Tab");
    await expect(trigger).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Cerrar" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  }
});

test("section navigation reaches the palette and studio answers", async ({ page, isMobile }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  if (isMobile) {
    const toggle = page.getByRole("button", { name: "Abrir menú" });
    await toggle.click();
    await expect(nav).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await nav.getByRole("link", { name: "Colores" }).click();
  if (isMobile) await expect(nav).toBeHidden();
  const colors = page.locator("#colores");
  await expect(colors).toBeInViewport();
  await expect(colors.getByRole("listitem")).toHaveText(["Arena", "Raíz", "Cenote", "Obsidiana"]);

  await page.getByRole("link", { name: "Volver arriba" }).click();
  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await nav.getByRole("link", { name: "El estudio" }).click();
  await expect(page.getByRole("heading", { name: "Capa por capa." })).toBeInViewport();
  await page.getByText("¿Qué significa bajo pedido?").press("Enter");
  await expect(page.getByText(/Empezamos a hacer tu maceta/)).toBeVisible();
});
