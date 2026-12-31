# Paris Hindu Summit

[Public website](https://parishindusummit.org) · [Admin](https://parishindusummit.org/admin) · [GitHub](https://github.com/bhbcuc/paris-hindu-summit-2026)

The summit is preparing for **2027**. Its date and venue are pending. The repository keeps its original 2026 name because the Cloudflare integration points here.

**A push to `master` deploys production.** Work on a branch until the change is ready. The web app and the API deploy together. The Expo app and mail router have separate release processes.

## Run locally

Use Git, Node.js 24 or newer and Bun 1.5. The local setup was tested on macOS with Node 26 and Bun 1.5.0. Start in a new directory if you already have a checkout.

```sh
git clone https://github.com/bhbcuc/paris-hindu-summit-2026.git
cd paris-hindu-summit-2026
bun install --frozen-lockfile
bun run setup:local
bun run dev
```

Open [the homepage](http://localhost:3001), [programme](http://localhost:3001/programme) and [admin sign-in](http://localhost:3001/admin). No Cloudflare login or production credentials are needed. The first build may download fonts.

The setup command generates a private `.dev.vars` if missing and applies the SQL files in order to local D1 under `.cloudflare/state`. Stop the dev server before rerunning setup so it releases the local database. Rerunning setup keeps existing credentials and applies pending migrations. Local D1 starts empty. The homepage shows fallback copy and the programme may have no sessions. A successful GET to [local settings](http://localhost:3001/api/v1/settings) returns `null` until settings are saved.

To try editing on a fresh **local** database, temporarily set `ALLOW_INITIAL_ADMIN_SIGNUP=true` in `.dev.vars`, restart the server and create the first local administrator at `/admin`. Turn the setting back to `false` and restart. Use fictional data. Outgoing mail is disabled by default.

## Before merging

```sh
bun run build
bun run lint
bun run check
```

The Vinext build generates Cloudflare binding types. The check command runs TypeScript, admin and payment-removal checks, D1 safety tests and organization compatibility tests. Use `bun run start` to preview the built Worker locally. The Cloudflare dashboard calls `bun run build:vinext` directly, so keep that script available.

## Find the right file

| Task | Start here |
| --- | --- |
| Change a page or its layout | [Routes](app), [site components](components/site), [theme](app/assembly-theme.css) |
| Update the 2027 announcement | [Product checklist](docs/PRODUCT_SPEC_CHECKLIST.md) |
| Change an editor or a permission | [Admin UI](components/admin), [admin API](server/admin.ts), [authentication](server/auth.ts) |
| Trace a request from the browser | [Client](lib/api.ts), [route handlers](app/api), [Hono API](server/app.ts) |
| Change storage or database structure | [Worker bindings](cloudflare.config.ts), [migrations](db/migrations), [tools](scripts) |
| Work on mobile mail or inbound routing | [Mail Desk](apps/mail-desk/README.md), [Email Routing](cloudflare/mail-router/README.md) |
| Take over operations or recover a release | [Operations and handoff](docs/OPERATIONS.md) |
| Work with a coding agent | [AGENTS.md](AGENTS.md) |

The active stack uses Vinext, Vite, Cloudflare Workers, D1 and R2. The [archive](docs/archive) preserves earlier design, migration and Convex records. Follow the current runbook for production work.
