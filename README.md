# LUUM

LUUM is a Mexican design studio making planters to order. This repository contains one Next.js App Router application for the Spanish storefront and administration.

The public homepage at `/` presents three concept studies, approximate filament colors and the studio's made-to-order process. The studies are editorial previews, outside the sellable catalog. Owner sign-in is at `/admin`. Catalog sales, order management and payments are future work.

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

The second command creates an ignored `.env.local` with only the local URL and publishable key. It refuses to overwrite an existing file. Restart Next.js after changing settings and rebuild before production-mode tests. Without a configured backend, the admin page shows an unavailable state.

[Local Studio](http://127.0.0.1:54323) manages test identities. For a manual demo, create a confirmed email/password user in Authentication, then use the local SQL editor to grant that user membership.

```sql
insert into public.administrators (user_id)
values ('<local-auth-user-uuid>');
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
- `src/features` contains administrator access and catalog material definitions.
- `src/lib` contains Supabase configuration and price handling. Prices use integer centavos and display in MXN.
- `src/styles/globals.css` defines LUUM's design tokens.
- `supabase/tests/database` covers permissions with pgTAP. Vitest tests live beside their modules and Playwright tests live under `tests/e2e`.
