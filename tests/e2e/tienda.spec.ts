import { expect, test } from "@playwright/test";

test("the shop accepts the selected color from the homepage palette", async ({ page }) => {
  await page.goto("/tienda");
  await expect(page.locator("#colores")).toHaveCount(0);
  await expect(page.locator("#macetas")).toBeInViewport();
  await page.goto("/#colores");
  const study = page.locator("#colores");
  await expect(study).toBeInViewport();
  await expect(study.getByRole("heading")).toHaveText("Los colores");
  await expect(study).toContainText("Del beige cálido de la arena al negro de la obsidiana. Cuatro tonos de acabado mate para jugar con la luz de tu espacio.");
  const preview = study.getByRole("img");
  const images = new Set<string>();
  for (const name of ["Arena", "Cenote", "Raíz", "Obsidiana"]) {
    const color = study.getByRole("button", { name });
    await color.press("Enter");
    await expect(color).toHaveAttribute("aria-pressed", "true");
    await expect(preview).toHaveAttribute("alt", new RegExp(name + "$"));
    images.add(await preview.evaluate(async (image: HTMLImageElement) => {
      await image.decode();
      return image.currentSrc;
    }));
  }
  expect(images.size).toBe(4);
  await study.getByRole("link", { name: "Ver todas en Obsidiana" }).press("Enter");
  await expect(page).toHaveURL("/tienda?color=black#macetas");
  await expect(page.locator("#macetas img").first()).toBeInViewport();
  await expect(page.locator("#colores")).toHaveCount(0);
  await expect(page.locator("#macetas img[alt$='en tono Obsidiana']")).toHaveCount(3);
  await expect(page.getByRole("group", { name: "Color", exact: true })).toHaveCount(0);
  const palette = page.getByRole("group", { name: "Color de Espiral" });
  await expect(palette.getByRole("button")).toHaveCount(4);
  await palette.getByRole("button", { name: "Raíz" }).click();
  await expect(page.locator("#macetas img[alt$='en tono Obsidiana']")).toHaveCount(2);
});

test("list and grid preserve the finish, order and filters", async ({ page }) => {
  await page.goto("/tienda");
  const list = page.getByRole("button", { name: "Vista de lista" });
  const grid = page.getByRole("button", { name: "Vista de cuadrícula" });
  const card = page.getByRole("link", { name: "Ver detalle de Espiral" });
  const palette = page.getByRole("group", { name: "Color de Espiral" });
  await expect(list).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator("img")).toHaveCount(1);
  await palette.getByRole("button", { name: "Cenote" }).click();
  await expect(card.getByRole("img")).toHaveAttribute("src", /spiral-navy-blue/);
  await page.getByRole("combobox", { name: "Ordenar por" }).selectOption("name");
  await grid.press("Enter");
  await expect(grid).toHaveAttribute("aria-pressed", "true");
  await expect(card.locator("img")).toHaveCount(1);
  await expect(card.getByRole("img")).toHaveAttribute("alt", /en tono Cenote$/);
  await expect(page.getByRole("link", { name: /Ver detalle de/ }).first()).toHaveAccessibleName("Ver detalle de Anillos");
  await expect(card).toHaveAttribute("href", "/tienda/espiral?color=navy-blue");
  await page.getByRole("searchbox").fill("espiral");
  await list.press("Enter");
  await expect(page.getByRole("link", { name: /Ver detalle de/ })).toHaveCount(1);
  await expect(palette.getByRole("button", { name: "Cenote" })).toHaveAttribute("aria-pressed", "true");
});

test("the shop is linked from home and the product opens with the keyboard", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await page.getByRole("link", { name: "Tienda", exact: true }).click();
  await expect(page).toHaveURL(/\/tienda$/);
  await expect(page.getByRole("heading", { name: "Elige tu maceta" })).toBeVisible();
  await expect(page.getByText(/imágenes conceptuales/)).toBeVisible();
  await expect(page.getByAltText(/Pliegues, Espiral y Anillos con un filodendro, una peperomia y un helecho/)).toBeVisible();
  await expect(page.getByText("Las plantas no están incluidas.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const image of await page.locator("main img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  const trigger = page.getByRole("link", { name: "Ver detalle de Anillos" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/tienda/anillos?color=navy-blue");
  await expect(page.getByRole("heading", { name: "Anillos" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Cenote", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await expect(trigger).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Contáctanos" }).click();
  await expect(page).toHaveURL("/contacto");
  await expect(page.getByRole("heading", { name: "En construcción" })).toBeVisible();
  await expect(page.getByText("404 · Contacto")).toBeVisible();
  expect((await page.request.get("/contacto")).status()).toBe(404);
  await page.getByRole("link", { name: "Volver a la tienda" }).click();
  await expect(page).toHaveURL("/tienda");
});

test("search and sorting work together and can be reset", async ({ page }) => {
  await page.goto("/tienda");
  const cards = page.getByRole("link", { name: /Ver detalle de/ });
  await expect(cards).toHaveCount(3);
  await page.getByRole("combobox", { name: "Ordenar por" }).selectOption("name");
  await expect(cards.first()).toHaveAccessibleName("Ver detalle de Anillos");
  await expect(page.getByRole("group", { name: "Color", exact: true })).toHaveCount(0);
  const search = page.getByRole("searchbox");
  await search.fill("pliegues");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toHaveAccessibleName("Ver detalle de Pliegues");
  await search.fill("inexistente");
  await expect(cards).toHaveCount(0);
  await page.getByRole("button", { name: "Ver todas" }).click();
  await expect(cards).toHaveCount(3);
  await expect(search).toHaveValue("");
  await expect(cards.first()).toHaveAccessibleName("Ver detalle de Espiral");
});

test("each shop card shows a single photo matching the selected finish and product page", async ({ page }) => {
  await page.goto("/tienda");
  const sources = new Set<string>();
  for (const design of ["Espiral", "Pliegues", "Anillos"]) {
    const palette = page.getByRole("group", { name: `Color de ${design}` });
    const trigger = page.getByRole("link", { name: `Ver detalle de ${design}` });
    const photo = trigger.getByRole("img");
    await expect(trigger.locator("img")).toHaveCount(1);
    for (const color of ["Arena", "Raíz", "Cenote", "Obsidiana"]) {
      const button = palette.getByRole("button", { name: color });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect(photo).toHaveAttribute("alt", new RegExp(`en tono ${color}$`));
      await photo.scrollIntoViewIfNeeded();
      sources.add(await photo.evaluate(async (image: HTMLImageElement) => {
        await image.decode();
        return new URL(image.currentSrc).searchParams.get("url") ?? image.currentSrc;
      }));
    }
    await trigger.click();
    await expect(page).toHaveURL(`/tienda/${design.toLowerCase()}?color=black`);
    const detail = page.getByRole("article");
    await expect(detail.getByRole("img")).toHaveAttribute("alt", /en tono Obsidiana$/);
    await detail.getByRole("button", { name: "Arena", exact: true }).press("Enter");
    await expect(detail.getByRole("img")).toHaveAttribute("alt", /en tono Arena$/);
    await page.goBack();
    await expect(photo).toHaveAttribute("alt", /en tono Obsidiana$/);
  }
  expect(sources.size).toBe(12);
});

test("preview prices in pesos work in both layouts, filters, ordering and product page", async ({ page }) => {
  await page.goto("/tienda");
  const catalog = page.locator("#macetas");
  const rows = catalog.getByRole("listitem");
  await expect(page.getByText(/precios de muestra/)).toBeVisible();
  await expect(rows.first()).toContainText("$590.00MXN");
  await catalog.getByRole("combobox", { name: "Ordenar por" }).selectOption("low");
  await expect(rows.first()).toContainText("Pliegues");
  await catalog.getByRole("button", { name: "Filtrar" }).click();
  await catalog.getByRole("combobox", { name: "Precio máximo" }).selectOption("52000");
  await expect(rows).toHaveCount(2);
  await catalog.getByRole("button", { name: "Vista de cuadrícula" }).click();
  await expect(rows.last()).toContainText("$520.00MXN");
  await rows.first().getByRole("link", { name: "Ver detalle de Pliegues" }).click();
  const detail = page.getByRole("article");
  await expect(detail).toContainText("Precio de muestra");
  await expect(detail).toContainText("$450.00MXN");
  await page.goBack();
  await expect(catalog.getByRole("button", { name: "Vista de cuadrícula" })).toHaveAttribute("aria-pressed", "true");
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText("Pliegues");
  await catalog.getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(rows).toHaveCount(3);
});
