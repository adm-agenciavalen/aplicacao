## Infraestrutura

- Hospedado como app Node.js na Hostinger; o build gera `.output/server/index.mjs` (Nitro, preset `node-server`).
- Banco MySQL/MariaDB via `mysql2` em `src/lib/db.server.ts`; as tabelas são criadas com `CREATE TABLE IF NOT EXISTS` no primeiro uso. Mudanças de schema entram nessa lista e precisam ser compatíveis com MariaDB 10.x.
- Segredos só em variáveis de ambiente (`.env` local, hPanel em produção); nunca no repositório.

## Project rules

- Funnel products, prices, steps and validation live only in `src/lib/catalog.ts`; screens and server import from it. Why: the offer must never differ between what is shown and what is accepted.
- Visitors never touch the database directly: funnel writes go through the public server functions in `src/lib/funnel.functions.ts`, which validate and then call `src/lib/funnel.server.ts`, where the save runs in a transaction with `SELECT … FOR UPDATE`. Why: the "finished applications are never overwritten" rule stays atomic.
- Team server functions use the `requireAdmin` middleware (`src/lib/auth.middleware.ts`), which reads the HttpOnly `valen_session` cookie; only the SHA-256 of the session token is stored (`admin_sessions`). Accounts live in `admins` with scrypt password hashes; add people with `npm run create-admin`. Why: the route guard only protects pages.
- The original site's CSS is kept in `src/styles/valen.css` (funnel, scope `.valen-app`) and `src/styles/crm.css` (team area, scope `.valen-crm`); screens use those class names instead of Tailwind utilities. Why: fidelity to the migrated design, and both sheets style bare elements differently.
- Admin pages live under `src/routes/_authenticated/` at `/admin` and `/admin/metricas`; CRM filters and view are URL search params.
- The commercial page is `/` and the application funnel is `/aplicacao`; every commercial button links to `/aplicacao` keeping the query string. Why: campaign links land on the commercial page and UTM parameters must reach the funnel.
- Commercial page copy, numbers and proof material live only in `src/lib/landing-content.ts`, styles in `src/styles/landing.css` (scope `.valen-lp`); settings the team edits in the panel (`/admin/pagina`) live in the `landing_settings` table, read through `src/lib/landing.server.ts`. Why: one place to edit content, and visitors still never query the database from the browser.
- Page events go through `trackEvent` in `src/lib/analytics.ts`, which only fires after the visitor's consent (`valen_metrics`). Why: tracking must respect the privacy choice shared with the funnel.
- The public page reads only the `video_url` key of `landing_settings` (`readVideoUrl`); any other setting must be read behind `requireAdmin`. Why: future internal settings must not become public automatically.
- Funnel completion is determined by `applicationStatus` in the catalog; choosing the solution (`service`) completes the application and leads to the `done` screen. The old project questions (`app`, `digital`) and `offer`/`proof` are legacy: drafts stopped there resume at `service`. Why: browser, server and resumed applications follow the same completion boundary.

- The testimonial carousel uses Embla for manual drag/touch navigation and Radix Dialog for accessible enlargement; its image manifest and copy live in landing-content.ts. Why: preserve screenshot proportions and avoid custom gesture and focus handling.

- Files named `*.server.ts` are server-only (the build refuses to ship them to the browser); anything referenced from a server function's `.middleware([...])` or top level must live in a non-`.server` file and import server code dynamically inside `.server()` handlers.
- Images live in `public/assets/`; each `src/assets/*.asset.json` points to `/assets/<file>`.
