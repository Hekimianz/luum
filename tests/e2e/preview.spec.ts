import { expect, test } from "@playwright/test";

test("the store announcement pulses continuously unless motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const dot = page.getByRole("banner").locator(".launch-dot");
  await expect(dot).toBeVisible();
  await expect(dot).toHaveCSS("animation-name", "launch-pulse");
  await expect(dot).toHaveCSS("animation-iteration-count", "infinite");
  const haloAnimation = () => dot.evaluate((el) => getComputedStyle(el, "::before").animationName);
  await expect.poll(haloAnimation).toBe("launch-halo");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(dot).toHaveCSS("animation-name", "none");
  await expect.poll(haloAnimation).toBe("none");
  await expect(dot).toBeVisible();
});

test("scroll entrances run once per visit and respect reduced motion", async ({ page }) => {
  await page.goto("/");
  const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  await expect(page.locator(".home-intro")).toHaveCSS("animation-name", reduced ? "none" : "home-rise");
  const blocks = await page.locator("#colores [data-reveal], #estudio [data-reveal], #nombre [data-reveal]").all();
  const last = page.locator("#nombre img[data-reveal]");
  await expect(last).not.toBeInViewport();
  await page.evaluate(() => {
    document.addEventListener("animationstart", (event) => {
      if (!event.animationName.startsWith("home-") || !(event.target instanceof Element)) return;
      const count = Number(event.target.getAttribute("data-entrances"));
      event.target.setAttribute("data-entrances", String(count + 1));
    });
  });

  for (const block of blocks) {
    await block.evaluate((element) => element.scrollIntoView({ block: "center" }));
    if (!reduced) await expect(block).toHaveAttribute("data-entrances", "1");
    await expect(block).toHaveCSS("opacity", "1");
  }

  await page.getByRole("link", { name: "Volver arriba" }).click();
  await expect(last).not.toBeInViewport();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
  await page.evaluate(() => new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  for (const block of blocks) {
    if (reduced) await expect(block).not.toHaveAttribute("data-entrances");
    else await expect(block).toHaveAttribute("data-entrances", "1");
  }
});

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
  await expect(story.getByRole("img", { name: /Raíces de una higuera/ })).toBeInViewport();
  await expect(story.locator('[lang="yua"]')).toHaveText("lu’um");
  await expect(story).toContainText("LUUM toma su nombre de lu’um, la palabra maya yucateca para tierra.");
  await expect(story).toContainText("La tierra es origen, refugio y posibilidad.");
});

test("each concept carries its color and outline into its detail and the palette", async ({ page }) => {
  await page.goto("/");
  const marks = [];
  for (const name of ["Arena", "Raíz", "Cenote"]) {
    const palette = page.locator("#colores li").filter({ hasText: name });
    const chip = palette.locator("svg");
    const fill = await chip.getAttribute("fill");
    const outline = await chip.locator("path").first().getAttribute("d");
    if (!fill || !outline) throw new Error(`Missing swatch for ${name}`);
    marks.push(outline);
    const card = page.locator("#macetas button").filter({ hasText: name });
    await expect(card.locator("svg[fill]")).toHaveAttribute("fill", fill);
    await expect(card.locator("svg[fill] path")).toHaveAttribute("d", outline);
    await card.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText(`Concepto en ${name}`).locator("svg path")).toHaveAttribute("d", outline);
    await dialog.getByRole("button", { name: "Cerrar" }).click();
  }
  expect(new Set(marks).size).toBe(3);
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
