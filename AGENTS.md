# LUUM — Agent & Engineering Instructions

## 1. Project purpose

LUUM is an independent Mexican design brand selling contemporary, organically inspired 3D-printed planters. Build a distinctive, production-ready e-commerce application, not a generic store template or a 3D-printing hobby website.

- Market: Mexico City (CDMX) and metropolitan area initially.
- Storefront language: Mexican Spanish; code, identifiers and engineering documentation in English.
- Currency: MXN. Store monetary values as integer centavos; format for es-MX.
- Positioning: original, aesthetic, well-made design at reasonable prices. Communicate 3D printing as a secondary aspect of the brand.
- Tagline: "Diseño con raíces."
- All planters are made to order. No finished-product stock in the MVP.

Treat confirmed decisions in this file as requirements. Where specifics are missing, keep them configurable or ask the owner rather than inventing business rules.

## 2. Scope

### MVP

- Online sales of planters only, plus Instagram DM orders manually registered in the same administration system.
- Collections, product catalog, product variants (size and color), product photography by color, search, filters (collection, size, color, price), and sorting.
- Guest checkout and optional customer accounts.
- Mercado Pago is the confirmed online payment provider. Card and bank-transfer payments, with automated provider confirmation for online payments. Payment links and manually recorded external payments for Instagram orders.
- Shipping restricted to the initial service area; per-product manufacturing estimates.
- Discount codes managed from admin.
- Basic customer-facing order tracking and automatic transactional emails.
- Centralized admin: catalog, collections, variants, orders, production, material inventory, customers, discounts, sales analytics and settings.
- Separate administrative accounts for both owners.
- Revenue, order count, bestsellers and sales channel analytics.

### Not in MVP

- Plants, planter-with-plant bundles, botanical library, plant care QR cards, physical bazar sales.
- Wishlists, customer reviews, automated printer integration, profit calculation and advanced personalization.
- Ready-to-ship inventory.

Do not add these features speculatively. Allow clean future extension without implementing unnecessary infrastructure.

### Unresolved decisions

- Delivery pricing, exact service-area rules and whether order pickup is offered.
- Exact transfer and payment-link support in the chosen Mercado Pago integration.
- Actual catalog, collection names, prices, sizes, printer profiles, production estimates, and physical validation of the ordered filament colors.
- Personalization rules, policies and final legal copy.

## 3. Visual identity

- Blend organic editorial design with architectural minimalism. The experience should feel like an independent contemporary design studio.
- Use the approved LUUM logo assets (organic tree/root symbol and Manrope Regular wordmark). Never redraw, substitute, distort or alter the logo without approval.
- Use Manrope for body/UI text and an elegant serif for editorial headlines. Final serif selection remains subject to review.
- Approved **brand/UI palette**:

| Token | Color | Hex |
| --- | --- | --- |
| Forest | Deep botanical green | #35483D |
| Ivory | Warm off-white | #F2EFE6 |
| Sage | Muted green | #A5AF96 |
| Terracotta | Warm clay | #C58970 |
| Sand | Natural beige | #D8C6AC |

These are **brand colors**, not necessarily real filament colors. Do not use them as evidence of product color availability.

- Use generous whitespace, carefully balanced editorial grids, natural textures, consistent typography, and restrained accents.
- Keep transitions subtle and elegant; respect prefers-reduced-motion.
- Avoid generic AI-generated website patterns: excessive rounded cards, gradients, decorative badges, redundant copy, glassmorphism, oversaturated colors, random iconography, flashy motion and generic marketing filler.
- Build mobile-first, with equally considered desktop compositions. Maintain accessible contrast, touch targets, keyboard navigation, labels, focus indicators and semantic structure.
- Light-first storefront; no unrequested dark-mode feature.
- The admin shares LUUM's design language but prioritizes readability and operational efficiency.

## 4. Non-negotiable image standards

**ALL generated images must look realistic, professionally photographed and visually credible, not AI-generated.** This applies to product images, hero imagery, collection covers, lifestyle photography, detail shots, promotional material, packaging concepts and all visual assets intended to depict physical objects. The approved logo and intentional illustrations are exempt from photorealism, but must still be professional, coherent and free of AI artifacts.

### Product realism and fidelity

- Prefer actual photographs of approved physical prototypes for final product listings. Generated imagery is only a concept or temporary development placeholder until validated against the actual manufactured object.
- Use real reference photos, CAD geometry, dimensions, manufacturing constraints and material swatches when available.
- Show believable FDM 3D-printed material: subtle realistic layer lines, plausible wall thickness, rims, seams, bases, drainage and geometries. Do not disguise the product as glazed ceramic, concrete or another material.
- Avoid perfect CGI surfaces, excessively polished renderings, plastic-looking plants, impossible shadows, floating objects, warped shapes, extra holes, inconsistent geometry, fake text, arbitrary logos and other generative artifacts.
- Maintain identical product geometry, proportions and texture across different views and colors of the same design. Only the selected color should change when representing a color variant.
- Natural or controlled studio lighting, coherent shadows, realistic depth of field, accurate scale, neutral white balance and tasteful editorial styling.
- No fake customer photos, fake reviews, fake manufacturing facilities or invented evidence of product quality.
- Plants may appear as lifestyle styling, but clearly communicate that plants are not included in MVP purchases. Use empty planters or unambiguous product-only views in the catalog.
- Do not publish generated images as verified photos of products that have not been manufactured or tested. Label conceptual imagery appropriately and replace or verify it before launch.

### Actual filament colors — INITIAL ORDER CONFIRMED

The owner supplied four Amazon listing screenshots of the filaments ordered. All four are **ELEGOO Matte PLA, 1.75 mm, 1 kg nominal spool size, advertised dimensional tolerance ±0.02 mm**. The initial product imagery must depict only these four filament colors.

| Variant ID | Manufacturer listing color | Approved LUUM storefront name | Approximate sRGB swatch | Visual reference |
| --- | --- | --- | --- | --- |
| beige | Beige | Arena | #D9C5AA | Warm light beige, soft creamy sand; not white or yellow |
| black | Negro | Obsidiana | #202023 | Neutral near-black, matte; not glossy |
| earth-brown | Marrón tierra | Raíz | #795747 | Muted warm earthy brown; not orange terracotta |
| navy-blue | Azul marino | Cenote | #31405E | Deep muted navy blue; not bright cobalt or teal |

The swatch hex codes are **visual estimates from the supplied listing imagery**, not manufacturer-certified values, calibrated measurements or guarantees of printed color. The four color identities and material line are confirmed from the owner's references. Arena, Obsidiana, Raíz and Cenote are the owner-approved, canonical Spanish storefront color names; only the approximate swatches remain subject to physical sample review. Use these names consistently across product cards, selectors, checkout, order confirmations, marketing and admin; keep manufacturer labels separately for material traceability. Do not reuse these names as collection names. The brand/UI palette above remains unchanged.

- Source references: the owner's four ELEGOO Amazon listing screenshots (Beige, Negro, Marrón Tierra, Azul Marino; provided December 21, 2026), saved as the reference set IMG_3507.jpeg–IMG_3510.jpeg. Include the actual reference files in the repository's design reference folder when available; do not treat the screenshots as publishable product photos.
- Use the relevant screenshot as a visual reference for each generated planter. Match the filament itself and illustrated sample's matte finish, rather than the cardboard spool. Do not reproduce the manufacturer's demonstration vase as a LUUM design unless independently authorized and appropriately licensed.
- Keep the exact same geometry, texture, framing and lighting across color variants. Only the filament color should change. Avoid warm grading that shifts beige or brown, and blue grading that shifts black or navy.
- Do not invent sage, forest green, terracotta, or any other sellable color just because it appears in the brand palette. Additional product colors require owner approval and sourcing.
- Each generated depiction must look like a photograph of a plausible matte PLA FDM print, not glossy plastic, stoneware, ceramic or a perfect CGI render.
- Validate against actual printed samples under neutral lighting before approving final product images. Replace provisional swatches as needed; on-screen color varies by device. Do not claim physical stock levels or spool counts from these listing images.
- Keep color names, swatches, material metadata, reference assets and availability configurable in the catalog rather than hardcoding arbitrary colors into product components.

### Image workflow and acceptance criteria

- Use suitable real photography or a high-quality image generation tool; do not simulate product photography with cheap SVG illustrations or CSS shapes.
- Inspect every generated image at full size before using it. Reject or regenerate imagery with suspicious geometry, lighting, texture, labels, colors or repeated artifacts. The image must pass a credible professional product-photography review.
- For a product gallery, prioritize clear front/three-quarter views, rim/interior or base details where relevant, a close-up of actual print texture and a scale/lifestyle view.
- Use consistent composition, background, aspect ratios and framing within each collection. Never stretch or crop away important product details.
- Provide descriptive Spanish alt text; decorative images use empty alt text. Optimize responsive WebP/AVIF assets with appropriate dimensions, sizes and lazy loading. Prioritize the above-the-fold hero without compromising performance.
- Respect asset usage rights and keep source/provenance records. Do not copy other brands' photography, logos or packaging designs.

## 5. Storefront UX

- Desktop navigation: LUUM logo, Tienda, Colecciones (with collection dropdown), Nosotros, and search/account/bag icons. Mobile: accessible menu, centered logo and bag.
- Hybrid catalog navigation: all products plus dedicated collection overview/detail pages.
- Homepage: editorial hero, collection discovery, featured products, made-to-order/design philosophy, selected Instagram content and footer. Avoid autoplay carousels, intrusive popups or excessive sales banners.
- Product detail: gallery that updates with selected color, size selection, price, dimensions, material/finish, drainage, intended use, product care, production estimate, quantity, add to bag and related products. Only show verified specifications.
- Shopping bag: accessible side drawer plus dedicated cart page. Keep cart contents through reload and handle unavailable variants gracefully.
- Checkout: guest/account flow, delivery address and validation, cost summary, discount, payment, confirmation and basic tracking. Clearly distinguish manufacturing lead time and delivery time.
- Pages: home, tienda, product detail, colecciones, collection detail, carrito, checkout, order confirmation/tracking, cuenta, nosotros, contacto, FAQs, shipping/returns, privacy and terms.
- Design collection names from prior mockups (Duna, Onda) are examples, not approved production catalog entries.
- Empty, loading, error and success states must be designed. No dead links or fake functionality.

## 6. Administration and business rules

- Single dashboard with overview, orders, production, products, collections, materials, customers, discounts and settings.
- Product hierarchy: collection -> product -> size/color variants. Variants can independently control price, dimensions, availability, material requirements and estimated print/manufacturing time. Images are associated with the relevant product/color.
- Support online and Instagram channels; distinguish their origin in order records and analytics. Only authorized administrators may manually confirm externally received payments; log who confirmed them and when.
- Separate payment status from fulfillment status. Internal fulfillment stages can include confirmed, in production, quality inspection, ready for dispatch, shipped, delivered and cancelled. Expose simpler customer statuses in Spanish. Keep an auditable status history.
- Paid/confirmed orders automatically create production tasks. Prioritize by purchase date, with explicit manual overrides. Track individual print attempts, failures, actual time, waste, reprints and quality checks.
- Track filament inventory in grams by material, color and relevant stock batch. Use an auditable material-movement ledger plus reservations; calculate physical stock and available stock separately.
- Reserve material for paid orders and reconcile actual consumption on completed/failed attempts. Release appropriate unused reservations when cancelling. Implement transactional concurrency safeguards to prevent double reservations, duplicate jobs or negative available inventory.
- Prices, order item descriptions, selected variants, quantity and other relevant historical data must be snapshotted at purchase; catalog edits must not alter historical orders.
- All state transitions should be explicit and validated on the server; never trust client-supplied totals, roles, discounts or payment success.
- Payment provider webhooks must be verified, idempotent and retry-safe. Never fulfill from a client-side success redirect alone. Never store card details.
- Order tracking for guests must use secure, unguessable access or verified customer identity; a sequential order number is not authorization.
- Avoid speculative ERP/accounting complexity.

## 7. Technical architecture

Confirmed stack:
- Next.js App Router, TypeScript strict mode, npm with committed lockfile.
- Tailwind CSS, custom design system built on accessible headless primitives.
- Motion for restrained transitions.
- Supabase PostgreSQL, Supabase Auth and Supabase Storage.
- Vercel hosting; GitHub Actions CI and preview deployments.
- Vitest and Playwright from the beginning.
- Zod for validation and React Hook Form where useful.
- Resend proposed for transactional email; confirm configuration before production.

Use a modular monolith, with one Next.js application containing public storefront and protected admin, not separate microservices.

Suggested structure (adapt to the existing repo rather than duplicating it):

```text
src/
  app/                 # Route groups, layouts, admin, API/webhooks
  features/            # catalog, cart, checkout, orders, payments,
                       # production, inventory, customers, discounts
  components/          # shared UI, storefront, admin
  lib/                 # integration clients and cross-cutting utilities
  styles/              # design tokens and global styles
  types/
supabase/migrations/
tests/
public/
docs/
AGENTS.md
README.md
.env.example
.github/workflows/
```

- Prefer server components; use client components for genuinely interactive boundaries.
- Keep business logic in domain services, separate from UI and route handlers. Use server actions/handlers for mutations with authorization and validated input.
- Use strong types and generated database types; avoid any, assertions that conceal errors and duplicated runtime schemas.
- Use database migrations, foreign keys, constraints, appropriate indexes and transactions for integrity-critical writes. Never make untracked schema changes in production.
- Apply Supabase RLS and least-privilege policies, especially for orders, customers, addresses and admin data. Do not rely on UI hiding as security.
- Keep service role credentials server-only; never commit secrets or expose them through client variables, logs or fixtures.
- Use separate local/preview/production environments. Fixtures must clearly be demo data and not production products or customer records.
- Use provider abstractions only where practical. Verify provider capabilities against official documentation before committing to implementation.
- Handle provider outages, retries, webhooks and duplicate events. Log failures without sensitive information.

## 8. Engineering workflow

- Inspect the repo, existing implementation and instructions before changes. Preserve unrelated user changes.
- Develop in feature branches and pull requests; keep commits focused. Avoid direct changes to main or production unless explicitly authorized.
- Use clear English identifiers and maintain readable, small, cohesive modules.
- Implement vertical slices with functioning data flows; do not leave decorative mock UI disguised as completed functionality.
- Prefer straightforward solutions and shared accessible primitives; do not introduce dependencies or abstractions without a practical benefit.
- Maintain docs when changing architecture or business decisions. Do not silently decide unresolved business policies.
- Write tests with each feature. Include unit tests for prices, discounts, variant availability, inventory and status transitions; integration tests for permissions, order creation, reservation and payment webhook idempotency; E2E tests for browsing, variant selection, cart, checkout, order tracking and admin flows.
- CI should run npm ci, lint, typecheck, unit tests and production build; run relevant Playwright coverage in CI with isolated test configuration. Never bypass failing checks or claim a test passed if not executed.
- Check keyboard interactions, responsive breakpoints, reduced motion, accessibility, image crops, loading/error states and real user journeys. Inspect rendered pages after meaningful visual changes.
- Follow current official documentation for framework and provider integrations. Verify versions against the repo and lockfile.
- Do not deploy, purchase services, change live payment settings or overwrite production data without explicit authorization.
- Report changes, actual verification, known limitations, assumptions and remaining work in handoff.

## 9. Implementation order

1. Foundation: repo tooling, design tokens/logo, Supabase setup, schema, auth, tests and CI.
2. Storefront: navigation, homepage, collections, catalog and product detail.
3. Admin: collections, product variants/images and material management.
4. Commerce: cart, checkout, shipping, discounts, payments, transactional email and order tracking.
5. Operations: production tasks, reservations, failed prints, Instagram orders and analytics.
6. Launch: real verified product photography and specifications, approved policies, security/accessibility checks, performance, operational tests and deployment.

Do not treat aspirational mockups as validated real-world products. Before launch, the real product, manufacturing quality, materials, delivery promises and photography must support the brand's visual expectations.
