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

test("the homepage loads the correct cover and all editorial images", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Diseño con raíces." })).toBeVisible();
  await expect(page.getByRole("banner").getByAltText("LUUM")).toBeVisible();
  await expect(page.locator("#estudio img")).toHaveCount(2);
  const cover = page.getByAltText(/Concepto de dos macetas/);
  await expect(cover).toBeVisible();
  expect(await cover.evaluate((img) => (img as HTMLImageElement).currentSrc))
    .toContain("hero-daylight.");
  // Preserve the daylight exposure of the photograph.
  await expect(cover).toHaveCSS("filter", "none");
  await expect(cover.locator("..")).toHaveCSS("filter", "none");

  for (const image of await page.getByRole("img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  const detail = page.getByRole("img", { name: /relieve color Raíz/ });
  await expect(detail).toHaveAttribute("src", /detail-earth-brown[^/]*\.webp$/);
  expect(await detail.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThanOrEqual(1200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Volver arriba" }).click();
  await expect(page.getByRole("banner")).toBeInViewport();
});

test("local photos fit their original resolution on UHD desktop and high-density mobile", async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 3840, height: 2160 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const checkPhotos = async () => {
    const photos = page.locator("main img, [role=dialog] img");
    await expect(photos.first()).toBeVisible();
    const problems = await photos.evaluateAll(async (elements) => {
      const failures = [];
      for (const image of elements) {
        if (!(image instanceof HTMLImageElement) || image.src.endsWith(".svg")) continue;
        image.loading = "eager";
        await image.decode();
        const { width, height } = image.getBoundingClientRect();
        if (image.currentSrc.includes("/_next/image?") ||
            Math.round(width * devicePixelRatio) > image.naturalWidth ||
            Math.round(height * devicePixelRatio) > image.naturalHeight) {
          failures.push({ src: image.currentSrc, width, height });
        }
      }
      return failures;
    });
    expect(problems).toEqual([]);
  };
  await page.goto("/");
  await checkPhotos();
  await page.getByRole("button", { name: "Ampliar textura de Espiral" }).click();
  await checkPhotos();
  await page.goto("/tienda");
  const product = page.getByRole("link", { name: "Ver detalle de Espiral" });
  await expect(product).toBeVisible();
  await checkPhotos();
  await product.click();
  await expect(page.getByRole("article")).toBeVisible();
  await checkPhotos();
  await page.getByRole("button", { name: "Textura · Arena" }).click();
  await checkPhotos();
  await page.getByRole("button", { name: "Ambiente · Arena" }).click();
  await checkPhotos();
  await page.goBack();
  await page.getByRole("button", { name: "Vista de cuadrícula" }).click();
  await checkPhotos();
});

test("the name story distinguishes the brand from the Yucatec Maya word", async ({ page }) => {
  await page.goto("/#nombre");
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

test("trying a finish in quick view leaves the homepage cover unchanged", async ({ page }) => {
  await page.goto("/#macetas");
  const card = page.locator("#macetas button").filter({ hasText: "Espiral" });
  const cover = card.locator("img");
  await expect(cover).toHaveAttribute("alt", /en tono Arena$/);
  const initial = await cover.getAttribute("src");
  await card.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Espiral" });
  await dialog.getByRole("button", { name: "Obsidiana" }).press("Enter");
  await expect(dialog.getByRole("img")).toHaveAttribute("alt", /en tono Obsidiana$/);
  expect(await cover.getAttribute("src")).toBe(initial);
  await expect(card).toContainText("Arena");
  await page.keyboard.press("Escape");
  await expect(card).toBeFocused();
  await expect(cover).toHaveAttribute("alt", /en tono Arena$/);
  await card.press("Enter");
  await expect(dialog.getByRole("button", { name: "Arena" })).toHaveAttribute("aria-pressed", "true");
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

test("the home palette advances every five seconds and respects manual choices and motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const start = new Date("2026-12-22T12:00:00Z");
  await page.clock.install({ time: start });
  await page.goto("/#colores");
  const palette = page.locator("#colores");
  await expect(palette).toBeInViewport();
  const pause = palette.getByRole("button", { name: "Pausar cambio de color" });
  const play = palette.getByRole("button", { name: "Activar cambio automático de color" });
  const check = async (name: string, id: string) => {
    await expect(palette.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(palette.getByRole("img")).toHaveAttribute("alt", new RegExp(name + "$"));
    await expect(palette.getByRole("link")).toHaveAttribute("href", `/tienda?color=${id}#macetas`);
  };

  await expect(pause).toBeVisible();
  await page.clock.pauseAt(new Date(start.getTime() + 60000));
  await palette.getByRole("button", { name: "Arena" }).press("Enter");
  await page.clock.fastForward(4999);
  await check("Arena", "beige");
  await page.clock.fastForward(1);
  await check("Raíz", "earth-brown");
  await page.clock.fastForward(4000);
  await palette.getByRole("button", { name: "Cenote" }).press("Enter");
  await page.clock.fastForward(4999);
  await check("Cenote", "navy-blue");
  await page.clock.fastForward(1);
  await check("Obsidiana", "black");
  await palette.getByRole("link").focus();
  await page.clock.fastForward(5000);
  await check("Obsidiana", "black");
  await pause.press("Enter");
  await page.clock.fastForward(10000);
  await check("Obsidiana", "black");
  await play.press("Enter");
  await page.clock.fastForward(5000);
  await check("Arena", "beige");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(play).toBeVisible();
  await page.clock.fastForward(5000);
  await check("Arena", "beige");
});

test("the primary menu offers the shop, contact and reviews in order", async ({ page, isMobile }) => {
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
  await expect(nav.getByRole("link")).toHaveText(["Tienda", "Contáctanos", "Reseñas"]);
  await nav.getByRole("link", { name: "Tienda" }).focus();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Contáctanos" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(nav.getByRole("link", { name: "Reseñas" })).toBeFocused();
  await nav.getByRole("link", { name: "Contáctanos" }).click();
  await expect(page).toHaveURL("/contacto");
  await expect(page.getByRole("heading", { name: "En construcción" })).toBeVisible();
});

test("the reviews link opens the construction notice and leads back to the shop", async ({ page, isMobile }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  const reviews = nav.getByRole("link", { name: "Reseñas" });
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "Reseñas" })).toHaveCount(0);
  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await reviews.click();
  await expect(page).toHaveURL("/resenas");
  if (isMobile) await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(reviews).toHaveAttribute("aria-current", "page");
  if (isMobile) await page.getByRole("button", { name: "Cerrar menú" }).click();
  await expect(page.getByRole("heading", { name: "En construcción" })).toBeVisible();
  await expect(page.getByRole("main")).toContainText("404 · Reseñas");
  expect((await page.request.get("/resenas")).status()).toBe(404);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Volver a la tienda" }).click();
  await expect(page).toHaveURL("/tienda");
});

test("the home palette serves native detail photos and the studio answers remain accessible", async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 2560, height: 1440 });
  await page.goto("/#colores");
  const colors = page.locator("#colores");
  await expect(colors).toBeInViewport();
  await expect(colors.getByRole("listitem")).toHaveText(["Arena", "Raíz", "Cenote", "Obsidiana"]);

  await expect(colors.locator("img")).toHaveCount(4);
  for (const image of await colors.locator("img").all()) {
    await expect(image).toHaveAttribute("src", /\/palette-[^/]+\.webp$/);
    await expect(image).toHaveCSS("scale", "none");
    const resolution = await image.evaluate(async (img: HTMLImageElement) => {
      await img.decode();
      return img.naturalWidth / (img.clientWidth * devicePixelRatio);
    });
    expect(resolution).toBeGreaterThanOrEqual(1);
  }
  await page.locator("#estudio").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "Capa por capa." })).toBeInViewport();
  await page.getByText("¿Qué significa bajo pedido?").press("Enter");
  await expect(page.getByText(/Empezamos a hacer tu maceta/)).toBeVisible();
});

test("visitors can inspect the print layers and return to Espiral with a plant", async ({ page }) => {
  await page.goto("/#estudio");
  const study = page.locator("#estudio");
  const scene = study.getByRole("img", { name: /Espiral en Raíz con una peperomia/ });
  await expect(scene).toHaveAttribute("src", /studio-peperomia[^/]*\.webp$/);
  await expect(study.getByText("La planta no está incluida.")).toBeVisible();
  const detail = study.getByRole("img", { name: /relieve color Raíz/ });
  const zoom = study.getByRole("button", { name: "Ampliar textura de Espiral" });
  const width = () => scene.evaluate((image) => image.clientWidth);
  const detailWidth = () => detail.evaluate((image) => image.clientWidth);
  expect(await width()).toBeGreaterThan(await detailWidth());
  await zoom.press("Enter");
  await expect(zoom).toHaveAttribute("aria-pressed", "true");
  expect(await detailWidth()).toBeGreaterThan(await width());
  await zoom.click();
  expect(await width()).toBeGreaterThan(await detailWidth());
});
