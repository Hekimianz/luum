import { expect, test } from "@playwright/test";

test("the prelaunch page and studio panel work with the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Diseño con raíces." })).toBeVisible();
  for (const image of await page.getByRole("img").all()) {
    await expect.poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.getByAltText("LUUM")).toBeVisible();
  await expect(page.getByAltText(/agave/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const trigger = page.getByRole("button", { name: "Conoce LUUM" });
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "El estudio" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("listitem")).toHaveText(["Arena", "Raíz", "Cenote", "Obsidiana"]);
  await expect(dialog.getByRole("button", { name: "Cerrar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
