# Working on Paris Hindu Summit

Use the [README](README.md) for setup, the [product checklist](docs/PRODUCT_SPEC_CHECKLIST.md) for organizer decisions and the [runbook](docs/OPERATIONS.md) for releases. Update the checklist when scope or delivery status changes. Archived documents describe previous deployments.

## Before editing

- Check the remote and branch. The active repository is `bhbcuc/paris-hindu-summit-2026`. Preserve unrelated changes. Pushing or merging to `master` deploys the live site.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing code. This project uses Next.js 16 App Router conventions with Vinext on Vite. Check behavior against the installed versions and heed deprecations.
- Follow nested instructions in the directory being changed, including [Mail Desk](apps/mail-desk/AGENTS.md).
- Install with `bun install --frozen-lockfile`. Initialize local data with `bun run setup:local`. Use `bun run dev` on port 3001. The development database commands ending in `:dev` can reach shared Cloudflare resources.

## Application boundaries

- Keep browser calls in [lib/api.ts](lib/api.ts) and enforce authentication, role and input checks on the server. Never expose an unauthenticated admin mutation, upload, seed or destructive route.
- The website and Expo client use Hono, Better Auth, D1 and R2. Keep uploads behind the authorized API, store object keys and resolve file URLs at read time. Do not add Convex clients to either app.
- Keep conference dates and venue pending until organizers confirm them. Preserve the historical years in evidence. Keep donations bank-transfer only. Do not reintroduce payment providers.
- Retain `convex/` for legacy dependencies. Before working on Convex code, read [the generated guidelines](convex/_generated/ai/guidelines.md). Only commits that touch Convex require the separate `bun run convex:deploy:prod` workflow with its backup and deployment credentials. Coordinate production authorization first.

## Data and delivery

- Never seed, fixture-sync, bulk import, repair or run reusable migration scripts against production. Use authenticated Admin edits for live content. Put ordered schema changes in `db/migrations/` and test locally. Follow the runbook for shared environments.
- Keep credentials, exports, fingerprints, personal data and local agent installations out of commits.
- Run `bun run build`, `bun run lint` and `bun run check`. For UI changes, exercise affected routes at desktop and mobile widths. Test empty and populated states where relevant. Report any unverified behavior.
- Use Cloudflare Workers Builds for authorized releases. Preserve the production fingerprint checks. Investigate any unexpected drift even if the Worker is already live. Verify the deployed commit, both domains and affected routes before reporting success.
