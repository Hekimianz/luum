import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { parseEnv } from "node:util";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../src/types/database";

function panelPath() {
  const path = process.env.LUUM_E2E_PATH;
  if (!path) throw new Error("Expected an isolated studio route");
  return path;
}

test("only the configured studio path serves the login", async ({ request }) => {
  const path = panelPath();
  for (const invalid of ["/admin", "/admin?seccion=pedidos", "/estudio", "/estudio/" + "0".repeat(32), path + "/other"]) {
    const result = await request.get(invalid, { maxRedirects: 0 });
    expect(result.status()).toBe(404);
    expect(result.headers().location).toBeUndefined();
    expect(await result.text()).not.toContain("Iniciar sesión");
  }
  const page = await request.get(path);
  expect(page.status()).toBe(200);
  expect(page.headers()["referrer-policy"]).toBe("no-referrer");
  expect(page.headers()["x-robots-tag"]).toContain("noindex");
  expect(page.headers()["cache-control"]).toContain("no-store");
  expect(await page.text()).toContain("Iniciar sesión");
  expect(await (await request.get("/")).text()).not.toContain(path);
});

function localAdminClient() {
  const settings = parseEnv(readFileSync(".env.local", "utf8"));
  const local = parseEnv(execFileSync(process.execPath, [
    "node_modules/supabase/dist/supabase.js", "status", "-o", "env",
  ], { encoding: "utf8" }));

  if (
    local.API_URL !== "http://127.0.0.1:54321" ||
    !local.SECRET_KEY ||
    settings.NEXT_PUBLIC_SUPABASE_URL !== local.API_URL ||
    settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== local.PUBLISHABLE_KEY
  ) {
    throw new Error("Admin tests require the local LUUM Supabase stack");
  }

  return createClient<Database>(local.API_URL, local.SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function removeTestOwner(db: ReturnType<typeof localAdminClient>, id: string) {
  const result = await db.auth.admin.deleteUser(id);
  if (result.error) throw result.error;
  await db.from("admin_activity").delete().eq("actor_id", id).throwOnError();
  await db.from("admin_activity").delete().eq("entity", "administrators").eq("record_key", id).throwOnError();
}

test("two administrators cannot over-reserve a single lot", async () => {
  const db = localAdminClient();
  const settings = parseEnv(readFileSync(".env.local", "utf8"));
  const lot = randomUUID();
  const owners: string[] = [];
  async function owner() {
    const email = `demo-reserve-${randomUUID()}@example.com`;
    const password = randomUUID();
    const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) throw error ?? new Error("Missing test identity");
    owners.push(data.user.id);
    await db.from("administrators").insert({ user_id: data.user.id }).throwOnError();
    const actor = createClient<Database>(settings.NEXT_PUBLIC_SUPABASE_URL ?? "", settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const signedIn = await actor.auth.signInWithPassword({ email, password });
    if (signedIn.error) throw signedIn.error;
    return actor;
  }
  try {
    const first = await owner();
    const second = await owner();
    await first.rpc("record_filament", {
      p_id: randomUUID(), p_color: "black", p_lot: lot, p_operation: "receive", p_grams: 500, p_note: "Demo",
    }).throwOnError();
    const batch = await first.from("filament_batches").select("id").eq("lot", lot).single().throwOnError();
    const results = await Promise.all([first, second].map((actor) => actor.rpc("record_filament", {
      p_id: randomUUID(), p_batch_id: batch.data.id, p_operation: "reserve", p_grams: 300, p_note: "Demo",
    })));
    expect(results.filter((result) => !result.error)).toHaveLength(1);
    expect(results.find((result) => result.error)?.error?.code).toBe("23514");
    const balance = await second.from("filament_batches").select("*").eq("lot", lot).single().throwOnError();
    expect(balance.data).toMatchObject({ physical_grams: 500, reserved_grams: 300, available_grams: 200 });
  } finally {
    if (owners.length) await db.from("filament_movements").delete().in("actor_id", owners).throwOnError();
    await db.from("filament_batches").delete().eq("lot", lot).throwOnError();
    for (const id of owners) await removeTestOwner(db, id);
  }
});

test("admin access follows membership changes and ends on sign-out", async ({ page }) => {
  const client = localAdminClient();
  const email = `luum-demo-${randomUUID()}@example.com`;
  const password = randomUUID();
  const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("Missing test user");

  try {
    await page.goto(panelPath());
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page.getByText("Esta cuenta no tiene acceso al panel.")).toBeVisible();

    const membership = await client.from("administrators").insert({ user_id: data.user.id });
    if (membership.error) throw membership.error;
    await page.reload();
    await expect(page.getByText(/Sesión de administración activa/)).toContainText(email);
    expect(new URL(page.url()).pathname).toBe(panelPath());

    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page.getByRole("button", { name: "Iniciar sesión" })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(panelPath());
  } finally {
    await removeTestOwner(client, data.user.id);
  }
});

test("owners manage a draft, its variants and photos, and account for real grams by lot", async ({ page }, info) => {
  test.setTimeout(75_000);
  const client = localAdminClient();
  const run = randomUUID();
  const name = `Demo ${run}`;
  const email = `studio-${run}@example.com`;
  const password = randomUUID();
  const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("Missing test user");
  const userId = data.user.id;
  const button = (label: string) => page.getByRole("button", { name: label, exact: true });
  const nav = (label: string) => page.getByRole("navigation").getByRole("link", { name: label, exact: true });
  const capture = async (stage: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(stage + ".png"), fullPage: true, scale: "css", caret: "initial" });
  };

  try {
    await client.from("administrators").insert({ user_id: userId }).throwOnError();
    await page.goto(panelPath());
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await button("Iniciar sesión").click();
    await expect(page.getByRole("heading", { name: "Vista general" })).toBeVisible();
    await capture("dashboard");
    await nav("Colecciones").click();
    await page.getByLabel("Nombre de la colección").last().fill(name);
    await button("Crear colección").click();
    await expect(page.getByText("Colección guardada.")).toBeVisible();

    await page.goto(panelPath() + "?seccion=productos&producto=nuevo");
    await page.getByLabel("Nombre del diseño").fill(name);
    await page.getByRole("combobox", { name: "Colección" }).selectOption({ label: name });
    await page.getByLabel("Descripción").fill("Diseño de prueba");
    await page.getByLabel("Publicar producto").check();
    await button("Crear producto").click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
    const variant = page.locator("details").filter({ hasText: "Nueva variante" });
    await variant.getByLabel("Tono").selectOption("beige");
    await variant.getByLabel("Tamaño").fill("Mediana");
    await variant.getByLabel("Precio en MXN").fill("579.05");
    await variant.getByLabel("Filamento (g)").fill("175");
    await variant.getByLabel("Disponible bajo pedido").check();
    await button("Agregar variante").click();
    await expect(page.getByText(/579.05 · Sin foto/)).toBeVisible();
    const photo = page.locator("details").filter({ hasText: "Nueva fotografía" });
    await photo.getByLabel("Tono").selectOption("beige");
    await photo.locator("input[type=file]").setInputFiles("src/components/storefront/images/tones/spiral.webp");
    await photo.getByLabel("Texto alternativo").fill("Maceta de prueba");
    await photo.getByLabel(/aprobada para uso público/).check();
    await button("Subir foto").click();
    await expect(page.getByText(/579.05 · Disponible/)).toBeVisible();
    await expect(page.getByText("Colección oculta")).toBeVisible();
    await page.reload();
    await page.getByRole("main").getByText(/Arena · Mediana/).click();
    const edit = page.getByRole("main").locator("details").filter({ hasText: "Guardar variante" });
    await expect(edit.getByLabel("Filamento (g)")).toHaveValue("175");
    await edit.getByLabel("Precio en MXN").fill("580");
    await button("Guardar variante").click();
    await expect(page.getByText(/580.00 · Disponible/)).toBeVisible();
    await capture("product");
    const product = new URL(page.url()).searchParams.get("producto");
    expect(product).toMatch(/^[0-9a-f-]{36}$/);
    await page.goto(`/tienda/${product}`);
    await expect(page.getByRole("heading", { name: "Maceta no disponible" })).toBeVisible();

    await page.goto(panelPath() + "?seccion=materiales");
    const receive = page.locator("details").filter({ hasText: "Entrada de filamento" });
    if (!(await receive.evaluate((element) => element.hasAttribute("open")))) await receive.locator("summary").click();
    await receive.getByLabel("Tono").selectOption("beige");
    await receive.getByLabel("Lote").fill(run);
    await receive.getByLabel("Gramos").fill("500");
    await receive.getByLabel("Motivo o referencia").fill(name);
    await button("Registrar entrada").click();
    const lot = page.getByRole("listitem").filter({ hasText: run }).filter({ hasText: /físicos/ });
    await expect(lot).toContainText("500 g disponibles");
    await page.getByText("Consumo, merma o reserva").click();
    const use = page.locator("details").filter({ hasText: "Consumo, merma o reserva" });
    await use.getByLabel("Lote disponible").selectOption({ label: `Arena · ${run} · 500 g` });
    await use.getByLabel("Movimiento").selectOption("reserve");
    await use.getByLabel("Gramos").fill("501");
    await use.getByLabel("Motivo o referencia").fill(name);
    await button("Registrar movimiento").click();
    await expect(page.getByRole("main").getByRole("alert")).toContainText("saldo disponible");
    await use.getByLabel("Gramos").fill("125");
    await button("Registrar movimiento").click();
    await expect(lot).toContainText("375 g disponibles");
    await capture("materials");
    const hold = page.locator("details").filter({ hasText: name });
    await hold.locator("summary").click();
    await hold.getByLabel("Acción").selectOption("use_reserved");
    await hold.getByLabel("Motivo o referencia").fill(name);
    await button("Aplicar a la reserva").click();
    await expect(lot).toContainText("375 g físicos · 0 g reservados · 375 g disponibles");
    await client.from("administrators").delete().eq("user_id", userId).throwOnError();
    await page.reload();
    await expect(page.getByRole("main").getByText("Esta cuenta no tiene acceso al panel.")).toBeVisible();
  } finally {
    const products = await client.from("products").select("id, product_images(object_path)").eq("name", name).throwOnError();
    for (const item of products.data) {
      await client.from("product_images").delete().eq("product_id", item.id).throwOnError();
      if (item.product_images.length) {
        const removed = await client.storage.from("catalog-photos").remove(item.product_images.map((photo) => photo.object_path));
        if (removed.error) throw removed.error;
      }
      await client.from("product_variants").delete().eq("product_id", item.id).throwOnError();
      await client.from("products").delete().eq("id", item.id).throwOnError();
    }
    await client.from("collections").delete().eq("name", name).throwOnError();
    await client.from("filament_movements").delete().eq("actor_id", userId).throwOnError();
    await client.from("filament_batches").delete().eq("lot", run).throwOnError();
    await removeTestOwner(client, userId);
  }
});

test("Instagram payment reserves a piece through a failed print, QA and delivery", async ({ page }, info) => {
  test.setTimeout(90_000);
  const client = localAdminClient();
  const run = randomUUID();
  const contact = "@demo_" + run.replaceAll("-", "").slice(0, 24);
  const code = "TEST-" + run.slice(0, 13).toUpperCase();
  const email = `orders-${run}@example.com`;
  const password = randomUUID();
  const { data, error } = await client.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("Missing test user");
  const userId = data.user.id;
  const product = "Demo " + run.slice(0, 8);
  const operator = "Demo " + run.slice(-8);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const capture = async (stage: string) => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(stage + ".png"), fullPage: true, scale: "css", caret: "initial" });
  };
  try {
    await client.from("administrators").insert({ user_id: userId, display_name: operator }).throwOnError();
    await client.from("collections").insert({ id: run, name: "Demo " + run }).throwOnError();
    await client.from("products").insert({ id: run, collection_id: run, name: product, description: "Prueba local" }).throwOnError();
    await client.from("product_variants").insert({
      id: run, product_id: run, size_label: "Mediana", color_id: "navy-blue", price_centavos: 51050, available: true,
    }).throwOnError();
    await client.from("variant_production").insert({ variant_id: run, filament_grams: 180 }).throwOnError();
    const settings = parseEnv(readFileSync(".env.local", "utf8"));
    const actor = createClient<Database>(settings.NEXT_PUBLIC_SUPABASE_URL ?? "", settings.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const signIn = await actor.auth.signInWithPassword({ email, password });
    if (signIn.error) throw signIn.error;
    await actor.rpc("record_filament", {
      p_id: randomUUID(), p_operation: "receive", p_note: "Demo", p_color: "navy-blue", p_lot: run, p_grams: 500,
    }).throwOnError();
    const batch = await client.from("filament_batches").select("id").eq("lot", run).single().throwOnError();
    await page.goto(panelPath());
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await button("Iniciar sesión").click();
    await page.getByRole("link", { name: "Descuentos", exact: true }).click();
    const createCode = page.locator("form").filter({ has: button("Crear código") });
    await createCode.getByLabel("Código", { exact: true }).fill(code.toLowerCase());
    await createCode.getByLabel("Valor del descuento").fill("10");
    await createCode.getByLabel("Compra mínima en MXN").fill("100");
    await createCode.getByLabel("Habilitar código").check();
    await button("Crear código").click();
    await expect(page.getByText("Código guardado.")).toBeVisible();
    await capture("codes");
    await page.getByRole("link", { name: "Pedidos", exact: true }).click();
    await page.getByRole("link", { name: /Nuevo pedido de Instagram/ }).click();
    await page.getByLabel("Variante 1").selectOption(run);
    await page.getByLabel("Contacto de Instagram").fill(contact);
    await page.getByLabel(/Destinatario/).fill("Entrega de prueba en CDMX");
    await page.getByLabel("Envío acordado en MXN").fill("50.60");
    await expect(page.getByText("$561.10")).toBeVisible();
    await page.getByLabel("Código de descuento").selectOption(code);
    await expect(page.getByText("$510.05")).toBeVisible();
    await capture("instagram");
    await button("Registrar pedido").click();
    await expect(page.getByText("Pago pendiente")).toBeVisible();
    await expect(page.getByText("$510.05")).toBeVisible();
    const orderUrl = page.url();
    await page.getByRole("combobox").selectOption(batch.data.id);
    await capture("order");
    page.once("dialog", (dialog) => dialog.accept());
    await button("Confirmar pago externo").click();
    await page.getByRole("link", { name: /Ir a producción/ }).click();
    const piece = page.locator("main > details").filter({ hasText: product });
    await piece.locator("summary").first().click();
    await piece.getByRole("button", { name: "Dar prioridad" }).click();
    await expect(piece.getByText("Restablecer prioridad")).toBeVisible();
    await piece.getByText("Iniciar impresión").click();
    await piece.getByText("Registrar falla").click();
    await piece.getByLabel("Tiempo real (min)").fill("10");
    await piece.getByLabel("Consumo total (g)").fill("23");
    await piece.getByLabel("Motivo de la falla").fill("Desprendimiento");
    await piece.getByText("Guardar falla").click();
    await piece.getByRole("combobox").selectOption(batch.data.id);
    await piece.getByText("Reservar para reimpresión").click();
    await piece.getByText("Iniciar impresión").click();
    await piece.getByText("Pasar a control de calidad").click();
    const qa = piece.locator("form").filter({ hasText: "Aprobar pieza" });
    await qa.getByLabel("Tiempo real (min)").fill("140");
    await qa.getByLabel("Consumo total (g)").fill("175");
    await qa.getByLabel("Merma incluida").fill("5");
    await capture("quality");
    await qa.getByText("Aprobar pieza").click();
    await expect(piece).toHaveCount(0);
    const balance = await client.from("filament_batches").select("*").eq("lot", run).single().throwOnError();
    expect(balance.data).toMatchObject({ physical_grams: 302, reserved_grams: 0, available_grams: 302 });
    await page.goto(orderUrl);
    await button("Marcar como enviado").click();
    await button("Marcar como entregado").click();
    await expect(page.getByRole("heading", { name: "Entregado" })).toBeVisible();
    await page.getByText("Historial del pedido").click();
    await expect(page.getByText(/Intento fallido/)).toBeVisible();
    await expect(page.getByText(/Pago confirmado/).first()).toContainText(operator);
    await page.getByRole("link", { name: /Ver ficha del cliente/ }).click();
    await page.getByLabel("Nombre", { exact: true }).fill("Prueba local");
    await button("Guardar ficha").click();
    await expect(page.getByText("Ficha guardada.")).toBeVisible();
    await capture("customer");
    await page.getByRole("link", { name: /Volver a clientes/ }).click();
    await page.getByLabel("Usuario de Instagram").fill(contact);
    await button("Buscar").click();
    const profile = page.getByRole("link").filter({ hasText: contact });
    await expect(profile).toContainText("1 compra · $510.05");
    await expect(profile).toContainText("Prueba local");
    await profile.click();
    await page.getByRole("link", { name: /Nuevo pedido/ }).click();
    await expect(page.getByLabel("Contacto de Instagram")).toHaveValue(contact);
    await page.getByRole("link", { name: "Ventas", exact: true }).click();
    await expect(page.getByText(product, { exact: true })).toBeVisible();
    await capture("sales");
    await page.getByLabel("Hasta", { exact: true }).fill("2000-01-01");
    await button("Filtrar").click();
    await expect(page.getByText("Sin ventas en este periodo.")).toBeVisible();
    await page.getByRole("link", { name: "Actividad", exact: true }).click();
    await page.getByLabel("Responsable").fill(operator);
    await page.getByRole("combobox", { name: "Sección" }).selectOption("discounts");
    await button("Filtrar").click();
    const row = page.locator("details").filter({ hasText: code });
    await expect(row).toContainText(operator);
    await row.locator("summary").click();
    await expect(row).toContainText("Compra mínima");
    await capture("activity");

    // A storefront quote never redeems a code or creates a sale.
    await page.goto("/tienda/espiral?color=navy-blue");
    await button("Agregar a la bolsa").click();
    await page.getByRole("link", { name: "Ver mi bolsa" }).click();
    await page.getByRole("link", { name: "Continuar al pago" }).click();
    await button("Llenar con un ejemplo").click();
    await button("Continuar al pago").click();
    await page.getByLabel(/Código de descuento/).fill(code.toLowerCase());
    await button("Aplicar").click();
    await expect(page.getByText(/59.00 de descuento en macetas/)).toBeVisible();
    await button("Revisar pedido").click();
    await expect(page.getByRole("heading", { name: "Revisa tu pedido" })).toBeVisible();
    await expect(page.getByText(/Total de prueba.*616\.00/)).toBeVisible();
    await actor.from("discounts").update({ active: false }).eq("code", code).throwOnError();
    await button("Finalizar prueba").click();
    await expect(page.getByText(/Código no válido/)).toBeVisible();
    const discounted = await actor.from("orders").select("total_centavos").eq("discount_code", code).single().throwOnError();
    expect(discounted.data.total_centavos).toBe(51005);

    // Two simultaneous confirmations of one payment must create exactly one job.
    await actor.rpc("create_instagram_order", {
      p_id: run, p_contact: contact, p_delivery: "Demo", p_shipping: 0, p_lines: [{ variant: run, quantity: 1 }],
    }).throwOnError();
    const item = await actor.from("order_items").select("id").eq("order_id", run).single().throwOnError();
    await Promise.all([1, 2].map(() => actor.rpc("confirm_instagram_payment", {
      p_order: run, p_batches: { [item.data.id]: batch.data.id },
    }).throwOnError()));
    const tasks = await actor.from("production_tasks").select("id").eq("item_id", item.data.id).throwOnError();
    expect(tasks.data).toHaveLength(1);
    const reserved = await actor.from("filament_batches").select("reserved_grams").eq("lot", run).single().throwOnError();
    expect(reserved.data.reserved_grams).toBe(180);
    await actor.rpc("advance_order", { p_order: run, p_target: "cancelled" }).throwOnError();
  } finally {
    const created = await client.from("order_events").select("order_id").eq("actor_id", userId).eq("event", "created").throwOnError();
    if (created.data.length) await client.from("orders").delete().in("id", created.data.map((event) => event.order_id)).throwOnError();
    await client.from("customers").delete().eq("instagram", contact.slice(1)).throwOnError();
    await client.from("discounts").delete().eq("code", code).throwOnError();
    await client.from("filament_movements").delete().eq("actor_id", userId).throwOnError();
    await client.from("filament_batches").delete().eq("lot", run).throwOnError();
    await client.from("product_variants").delete().eq("id", run).throwOnError();
    await client.from("products").delete().eq("id", run).throwOnError();
    await client.from("collections").delete().eq("id", run).throwOnError();
    await removeTestOwner(client, userId);
  }
});
