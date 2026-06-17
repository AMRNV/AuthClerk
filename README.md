# SaaS Org Starter (Node API + React)

A reusable multi-tenant starting point: a Node/Express API and a React (Vite)
web app, both backed by Supabase for auth, with Postgres tables for orgs,
users, and memberships so your domain tables can join against them with plain
foreign keys.

This is the decoupled-API version of the starter — the same Express API
is meant to serve the React web app today and a React Native (Expo) app
later, both as clients of one backend.

## Structure
```
api/    Express API — auth verification, org management, your future
        domain routes (projects, stages, reports, materials)
web/    React (Vite) app — sign-in/up, onboarding, dashboard
```

## Stack
- API: Node.js + Express + TypeScript, Postgres via Drizzle ORM
  (standard `pg` driver — works with Supabase, Neon, RDS, or local Postgres)
- Web: React + Vite + TypeScript + Tailwind, React Router for navigation
- Auth: Supabase Auth, email/password + Google/Apple social logins
- Org UI: `@supabase/auth-ui-react` for sign-in/up, custom org picker

## 1. Supabase setup
1. Create a project at https://supabase.com/dashboard
2. Under **Authentication → Providers**, enable Google and Apple (each needs
   OAuth credentials from the respective developer console)
3. Copy the **Project URL** and **anon/public key** from
   Project Settings → API into `web/.env` and `api/.env`
   (see each folder's `.env.example`)

## 2. Database setup
1. Use the Supabase project's built-in Postgres, or any other Postgres host
2. Put the connection string in `api/.env` as `DATABASE_URL`
   (use the "direct connection" string from Supabase, not the pooler, for
   Drizzle migrations)
3. From `api/`, push the schema: `npm run db:push`

## 3. Run it
```bash
npm install        # installs both workspaces from the repo root
npm run dev         # runs api (port 3001) and web (port 5173) together
```
Or run them separately with `npm run dev -w api` / `npm run dev -w web`.

## Organizations (multi-tenancy)
An organization is a workspace that groups users together. If you're building
a SaaS tool for companies, each company is an organization — its members sign
in to the same app but only see their own data. Every domain table you add
should have an `organizationId` column referencing `organizations.id`; every
query should filter by it.

The `organizations`, `users`, and `memberships` tables in
`api/src/db/schema.ts` are the source of truth. Your API owns this data
directly — there is no external service managing it.

- `POST /api/orgs` — create a new org; the caller becomes its admin
- `GET /api/orgs` — list all orgs the signed-in user belongs to
- The active org is selected on the onboarding page and stored in
  `localStorage`. The dashboard has a dropdown to switch between orgs.
- Every API request that touches real data sends the active org as an
  `X-Org-Id` header. `require-org` middleware verifies the user is actually
  a member before trusting it.

## How the pieces fit together
- The web app gets a Supabase session token client-side and sends it as
  `Authorization: Bearer <token>` on every API request.
- `api/src/middleware/auth.ts` verifies that token against Supabase and
  lazily upserts the user into your own `users` table (no webhooks needed).
- `api/src/middleware/require-org.ts` is the gate every real data route
  should use: it 401s with no session, 403s with no active organization
  or if the user isn't a member.
- On the web side, `RequireAuth` and `RequireOrg` (in `web/src/components`)
  redirect to sign-in or onboarding as needed.

## Extending for a new project
Add domain tables to `api/src/db/schema.ts` with an `organizationId` column
referencing `organizations.id`, add a route file under `api/src/routes`
that uses `requireOrg` and filters by `req.orgId`, and add the matching page
under `web/src/pages`. That's the one multi-tenancy rule to repeat
everywhere: every table and every query scoped to the active org.

## Adding the mobile app later
Because the API doesn't know or care which client is calling it, adding
mobile is additive, not a rewrite. A new `mobile/` folder running Expo,
using `@supabase/supabase-js` for auth and calling the same `/api/*` routes
with a Bearer token and `X-Org-Id` header exactly like the web app does,
is the whole integration. No second backend, no duplicated business logic.

## Notes
- Supabase's SDKs move fairly often — if anything errors on install or at
  runtime, check https://supabase.com/docs for current method names before
  assuming the logic here is wrong.
- This template intentionally has no UI beyond what's needed to demonstrate
  the auth flow and one authenticated API call. Your actual product screens
  are meant to be built on top of it.
