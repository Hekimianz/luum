# LUUM

LUUM is a Mexican design studio making planters to order. This repository contains one Next.js App Router application for the Spanish storefront and administration.

The public homepage at `/` presents three concept studies, approximate filament colors and the studio's made-to-order process. The shop at `/tienda` supports browsing, search, filters, sorting and direct links to product details. The homepage keeps its quick views. Contact and reviews currently show localized construction notices with HTTP 404. Owners manage the catalog, Instagram orders, production and filament inventory in the private studio. Online payments remain in preview.

## Studio dashboard

Run `npm run admin:link` after local setup and open the ignored Windows shortcut `.tmp/LUUM.url` with the development server on port 3000. The script adds a random path to an existing local configuration when the setting is absent. Re-running it refreshes the shortcut without changing the path. The old `/admin` address returns 404 without redirecting.

Set `LUUM_ADMIN_PATH` only on the server, separately for each deployment. Use `/estudio/` followed by 32 lowercase hexadecimal characters from a random generator. Missing or invalid settings disable the route. To rotate it, replace the setting, restart the server and update private bookmarks. Keep the address out of public links, screenshots and shared logs. Browser history and server access logs may contain the address. The URL reduces discoverability. Supabase authentication, owner membership checks and RLS still control access.

On a fresh local Supabase stack without named owners, `npm run admin:demo` provisions two test identities. The script requires the matching local URL and publishable key and refuses to overwrite users or credentials. Demo credentials live in the Git-ignored `.env.admin-demo.local`. Do not use demo accounts on a stack with named owners.

The configured local studio uses two independent owner logins. On the local Supabase URL only, the panel accepts `aram` or `fer` as aliases for their local test emails. Each owner has a separate ignored `.env.admin-<username>.local` file. Keep these files private and out of deployments. Use separate verified email identities for hosted environments.

- **Resumen** shows catalog visibility, inventory balances, pending payments, open tasks and orders ready to ship. The homepage studies do not count as products. There is no seeded material stock.
- **Actividad** shows the owner, time in Mexico City, operation, record and changed fields. Filter by owner name and area. Database triggers capture committed changes to the studio tables in the same transaction as the operation, including order, production and stock updates. Names come from trusted membership records. Order and stock histories snapshot the actor name. The panel also records successful owner sign-ins and sign-out requests. The log excludes customer field values, addresses, free-form notes and credentials. Neither owner can change or delete audit entries through the app. The log starts at migration time. It does not reconstruct older activity, track page views or audit edits made outside the application to raw Storage files.
- **Clientes** manages private studio records. Find an Instagram handle, edit contact details and notes, inspect order history or start another order. Instagram orders create or reuse a record by lowercased handle without the leading `@`. The handle is the matching key. Changing names, phone numbers or emails leaves order snapshots intact. These records do not create Supabase Auth accounts or subscribe anyone to email.
- **Descuentos** manages enabled and paused codes. Each code has a fixed MXN value or a percentage with two decimal places, a merchandise minimum and optional inclusive CDMX calendar dates. One code applies per order. Percentage discounts round to the nearest centavo and fixed amounts cannot exceed the merchandise subtotal. Shipping is excluded. Codes are reusable while active. The Instagram order transaction validates the code against current catalog prices and snapshots the code and savings. A retry retains the original terms.
- **Ventas** aggregates paid orders by payment date in Mexico City and excludes cancellations. Both date filters are inclusive and optional. Sales represent merchandise after discounts, with shipping reported separately. Channel totals count each order once. The top ten designs combine sizes and colors by product ID and use the most recent order label. The customer directory includes shipping in total spend. These views do not reconcile external refunds or payment processing fees.
- **Pedidos** records Instagram sales against available catalog variants with filament estimates. Owners can sell unpublished designs directly. Verify delivery coverage and explicitly enter the agreed shipping fee. The database snapshots the catalog and calculates totals. Review the saved amount before confirming receipt of the full external payment. Choose one matching lot per variant with enough available grams for the entire quantity. A shortage rolls back confirmation, tasks and reservations together. Reconcile inventory and retry. No charge or message is sent.
- **Producción** shows one task per paid piece, ordered by manual priority and then payment time. Start a print, move it to inspection and approve it with actual minutes, total grams and waste included in that total. On failure, the entire consumption counts as waste. Reserve again for a reprint. Record the result of active attempts before cancellation. Cancelled orders release unused reservations and keep the payment history. Handle refunds separately. Only fully approved orders can be marked shipped, then delivered.
- **Colecciones** creates and edits collections. Hiding a collection hides all its listings, including when an owner is browsing the storefront.
- **Productos** manages designs, variants and photos. Enter prices in MXN. The app stores integer centavos. Dimensions and manufacturing days appear on the selected variant when entered. Private print minutes and filament grams are saved in the same transaction. Hide products and variants to retire them.
- **Fotografías** accepts approved JPEG, PNG, WebP or AVIF inputs up to 4 MiB. The server converts them to public WebP derivatives, even for a draft product. Keep unapproved originals out of this form. Each tone has independent positions and Spanish alternative text.
- **Materiales** records whole grams by ELEGOO Matte PLA color and lot. Enter net material weight on receipt. A reservation reduces available grams. Consume or release a manual reservation once. Record waste and unreserved usage separately. The database locks the lot and records the owner, time and reason in an append-only ledger. Retried submissions share a movement ID. Production reservations are included in balances and can only be closed through the order and task workflows.

The dashboard relies on Supabase membership and RLS, with explicit authorization checks on each server action and database RPC. Only trusted operators grant owner membership. Keep local, preview and production identities separate.

## Storefront catalog

The shop reads published collections and products through Supabase RLS. The supported finishes are Arena, Raíz, Cenote and Obsidiana. Only available variants with a matching color photo appear. Each card initially shows the lowest matching price in MXN, or the price for the preferred tone when arriving from the homepage palette. The color query parameter sets an initial preference and keeps every available tone selectable. The selected color travels from the shop card or homepage quick view to the product page. Published products use stable UUID paths under `/tienda/`. Color and size preferences live in the URL. Guests and customers have read-only access.

Store approved WebP or AVIF derivatives in the public `catalog-photos` bucket and their relative paths in `product_images.object_path`. The lowest position per product and color supplies the cover and subsequent positions populate the gallery for that finish. Public object URLs remain readable even when a listing is hidden. Keep drafts and originals in the private `catalog-originals` bucket.

With no Supabase configuration or no displayable products, the shop shows the homepage’s three labeled concept studies with placeholder prices. The preview detail pages at `/tienda/espiral`, `/tienda/pliegues` and `/tienda/anillos` remain accessible from the home studies. They identify each editorial image’s original finish and allow adding selections to the preview bag. Demo prices are stored in centavos in `studies.ts` and used for preview layouts, sorting, filtering and the bag subtotal. These studies never enter the database. A failed query shows a retry state. Run the shop browser tests against an empty local catalog.

## Shopping bag

The shared drawer and `/carrito` store the product ID, color, size and quantity in `luum.cart.v1` in local storage. The bag syncs across tabs in the same browser. If storage is blocked, the current visit uses an in-memory bag. The header counts individual pieces.

The catalog supplies all display prices in integer centavos. Published items are resolved against visible variants when opening the bag. Unavailable selections stay removable and are excluded from the subtotal. Preview products are resolved locally from the studies and identified as sample prices. Remove unavailable selections before entering checkout.

## Checkout preview

From `/carrito`, follow “Continuar al pago” to `/checkout`. This guest flow is a simulation for both studies and published variants. Use “Llenar con un ejemplo” to try fictitious contact details. Try postal codes `06700` and `53000` to compare sample shipping costs, `64000` to check the coverage error and `DEMO10` to apply a sample discount. The fixtures in `src/features/checkout/preview.ts` do not define commercial terms.

With Supabase configured, the preview also accepts active codes from the dashboard. The server recalculates the bag and requests an exact-code quote on application, review and completion. Only the discount amount is public. The preview never creates customer profiles, redeems codes or contributes to sales. `DEMO10` remains exclusive to the simulation.

The server rechecks selections and recalculates totals on review and completion. Contact and address fields are submitted for validation only. The app does not persist them. Changing the bag in another tab resets the flow. Completing the preview keeps the bag intact and never creates an order, collects payment credentials, sends email or starts fulfillment.

## Mercado Pago test portal

Mercado Pago is the confirmed payment provider. The preview uses Checkout Pro via the [Orders API](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/create-order). By default the card and transfer choices only simulate checkout locally. They do not guarantee availability of a specific method in Mexico. With the test portal configured, the buyer chooses a method on Mercado Pago after reviewing the total.

Use an isolated, access-controlled HTTPS preview. In its server environment, set the following variables and restart Next.js.

- `MERCADO_PAGO_TEST_ACCESS_TOKEN` comes from the Mexican Checkout Pro application's [Prueba credentials](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/resources/credentials). Check the environment selector carefully. Production and test tokens can both start with `APP_USR`. Never use live credentials here.
- `MERCADO_PAGO_TEST_ORIGIN` is the exact HTTPS origin of this preview, without a path or trailing slash. Open checkout on that origin.
- `MERCADO_PAGO_TEST_COOKIE_SECRET` is an independent random secret of at least 32 characters. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Keep it private and stable across the preview's instances.

Use the example address and [test cards in an incognito window](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/integration-test/test-purchase-with-card). The server creates a manual test order with the recalculated total including shipping and discounts, a fixed fictitious email and a UUID idempotency key per review. It permits redirects only to the matching Mexican test checkout. The provider receives no entered contact or address fields. No LUUM order is created.

The latest attempt in the browser has a signed, HTTP-only receipt. On `/checkout/retorno` the server verifies it and checks the [order status](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/payment-management/status/order-status) directly. A success query parameter cannot confirm a payment. Browser tests deliberately disable the portal.

Before taking orders, exclude preview IDs and fixtures from the purchase path. Confirm coverage, shipping fees, lead times, discounts and supported payment methods. Add persistent order snapshots, verified idempotent [order notifications](https://www.mercadopago.com.mx/developers/es/docs/checkout-pro-orders/notifications), tracking and fulfillment safeguards before enabling real payments. Customer accounts and Instagram payment links are separate work.

## Run locally

Use Node.js 24 and npm. On Windows PowerShell, use `npm.cmd` and `npx.cmd` if PowerShell blocks npm scripts.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The public page works without Docker or environment variables. Fonts and brand assets are served locally. Manrope is the UI typeface and Cormorant Garamond is the provisional editorial serif. See [asset provenance](docs/assets.md).

## Local Supabase

Start Docker and run these commands from the repository root. The first run downloads the service images, creates a local database and applies migrations.

```sh
npm run db:start
npm run db:env
```

The second command creates an ignored `.env.local` with the local URL, publishable key and random private studio path. It refuses to overwrite an existing file. Restart Next.js after changing settings and rebuild before production-mode tests. Without a configured backend, the studio page shows an unavailable state.

[Local Studio](http://127.0.0.1:54323) manages test identities. For a manual demo, create a confirmed email/password user in Authentication, then use the local SQL editor to grant that user membership.

```sql
insert into public.administrators (user_id, display_name)
values ('<local-auth-user-uuid>', '<unique-owner-name>');
```

Use one identity per owner. There are no preset accounts. The proxy refreshes cookies. Server code verifies the user and queries membership under row-level security. Recheck authorization in every new privileged action. The private `catalog-originals` bucket allows administrators to upload and read source files.

Keep schema changes in `supabase/migrations`. Apply pending migrations with `npx supabase migration up --local`, then run `npm run db:types` and commit the generated file. Use `npm run db:stop` to stop local services.

## Verify

```sh
npm run lint
npm run typecheck
npm test
npm run db:test
npm run build
npx playwright install --only-shell chromium
npm run test:e2e
```

The database and admin tests need the local stack. Playwright starts a separate production server on port 3210 and tests desktop and mobile Chromium. Admin tests create disposable local identities and remove them after each test. To exercise only the public site after building, run `npm run test:e2e -- preview.spec.ts`.

GitHub Actions runs the checks on pushes and pull requests, including a check for outdated database types. Vercel previews and production each need their own Supabase project and public settings from `.env.example`. Keep privileged keys out of the application and repository. No deployment is configured here.

## Code map

- `src/app` contains routes, layouts and server actions.
- `src/components` holds UI built with Tailwind, Radix Dialog and Motion.
- `src/features` contains authentication, studio operations, catalog, shopping bag, checkout and payment logic.
- `src/lib` contains Supabase configuration and price handling. Prices use integer centavos and display in MXN.
- `src/styles/globals.css` defines LUUM's design tokens.
- `supabase/tests/database` covers permissions with pgTAP. Vitest tests live beside their modules and Playwright tests live under `tests/e2e`.
