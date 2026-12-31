# Operations and ownership transfer

Start with the [local setup](../README.md). This guide covers the production site, shared services and what to verify before an outgoing maintainer leaves.

## Transfer access

Have each incoming maintainer sign in with their own account and demonstrate the tasks below. Keep names, recovery methods and secret values in the organization’s private records. Do not depend on the outgoing maintainer’s browser profile.

| System | What the incoming owner should verify |
| --- | --- |
| [GitHub repository](https://github.com/bhbcuc/paris-hindu-summit-2026) | Clone, create a branch, review and merge changes. Identify an organization owner who can manage the Cloudflare GitHub App and its repository grant. |
| [Cloudflare](https://dash.cloudflare.com/) | Locate `summit-website`, build history, logs, D1, R2, Images, DNS, custom domains and Email Routing. Confirm who can change service access, billing, domain renewal and recovery. |
| [Website Admin](https://parishindusummit.org/admin) | An existing administrator adds the successor to the team. Verify sign-in, role and access. Keep an active administrator throughout the transfer. Editors manage content. Administrators and mail managers can access mail. |
| Mail | Confirm ownership of Resend, the verified sending domain, routing destinations and the Mail Desk distribution account. Use an approved test mailbox for delivery checks. |
| Legacy and recovery | Locate restricted backups, the password manager, and the owners of any remaining Convex and Vercel projects. Verify which endpoints are still in use before retiring any service. |

**Two dependencies need particular attention at offboarding.** The dashboard created a user API token called `summit-website GitHub builds`. Check who owns it. Replace it in Worker settings and prove a successful build before revoking that user’s access. The [router configuration](../cloudflare/mail-router/cloudflare.config.ts) also lists an individual forwarding address. Verify a replacement destination, update routing and test receipt before removing the previous recipient.

After a successful handover, remove departed users from each service and rotate credentials they held. Record the date, responsible owners, test build and unresolved items in the internal handover record.

## Runtime and secrets

| Environment | Worker | D1 | R2 |
| --- | --- | --- | --- |
| Local | Vinext on port 3001 | Local simulation | Local simulation |
| Shared development | `summit-website-dev` | `summit-db-dev` | `summit-assets-dev` |
| Production | `summit-website` | `summit-db` | `summit-assets` |

[Cloudflare config](../cloudflare.config.ts) selects development bindings for development mode or previews. The default production build uses live resource names. Local data lives under `.cloudflare/state`. Never copy production data into a developer checkout.

The browser loads public content from `/api/v1/*`. [Hono](../server/app.ts) reads D1 and serves R2 files at `/api/v1/files/*`. [SmartImage](../components/site/smart-image.tsx) bypasses the image optimizer for those URLs. [Better Auth](../server/auth.ts) handles `/api/auth/*` and D1 sessions. [Admin routes](../server/admin.ts) enforce team roles. There are also compatibility routes in `app/api/admin/mail/`.

Use Cloudflare Worker secrets for runtime credentials and the ignored `.dev.vars` for local development. The build token is separate. Never expose any of these values in browser bundles, logs, tickets or Git.

| Binding | Purpose and rotation impact |
| --- | --- |
| `BETTER_AUTH_SECRET` | Session protection. Coordinate rotation with the web and Expo teams because users may need to sign in again. |
| `ADMIN_API_TOKEN` | Privileged server-side access. Identify callers before rotating it. Keep it out of client apps. |
| `MAIL_INGEST_SECRET` | Inbound archive authentication. Coordinate changes across the mail router, website Worker and any active legacy receiver. |
| `RESEND_API_KEY` | Outbound mail. Leave blank locally unless testing against an approved account. |
| `ALLOW_INITIAL_ADMIN_SIGNUP` | First-account setup only. Keep it false on established environments. |

## Release a website change

1. Review the branch diff, run the [checks](../README.md#before-merging) and test affected routes. Use a development account for writes. Schedule editorial work outside the release window to make drift easier to interpret.
2. Merge to `master`. In Cloudflare open **Workers & Pages → summit-website → Deployments**. Confirm the build shows the GitHub commit. Preview builds are disabled. The Expo app and mail router are not deployed by this pipeline.
3. Confirm the log shows the Vinext build, initial production fingerprint, Worker upload, **No drift** and final success. Check that the active version matches the Git commit and intended traffic allocation.
4. Visit [apex](https://parishindusummit.org) and [www](https://www.parishindusummit.org). Check the announcement, programme, one uploaded image, registration page and admin sign-in. Do not submit real forms during a smoke test.

### Reconnect a lost build integration

In **summit-website → Settings → Builds**, connect the existing Worker to `bhbcuc/paris-hindu-summit-2026`. Choose `master`, root `/`, builds enabled, preview builds disabled and a dedicated authorized token. Use the following two fields separately.

**Build command**

```sh
bun run build:vinext
```

**Deploy command**

```sh
bun run db:fingerprint:prod --out /tmp/summit.json && ./node_modules/.bin/cf deploy --prebuilt --message "GitHub $WORKERS_CI_COMMIT_SHA" && bun run db:fingerprint:prod --baseline /tmp/summit.json
```

A plain `cf deploy` can misidentify the framework because Next.js, Vite and Hono coexist. Keep the prebuilt flag and the repository’s pinned CLI. Confirm reconnection with a reviewed change and check the build log.

### Diagnose failure or roll back

- **No build appears.** Check the pushed SHA, production branch, GitHub App access, build watch paths and Disable builds switch.
- **Build or initial fingerprint fails.** Check Bun installation, the lockfile, build token and D1 access. Identify the active version before retrying. Do not bypass the check.
- **Post-deploy drift.** The new Worker may already be live. Save the build ID, versions, timestamps and changed table names privately. Check for legitimate registrations, incoming mail and authenticated admin edits. Investigate unexplained changes with the data owner. Do not overwrite live records to recreate a baseline.
- **Broken release.** In Deployments, select the last known good version compatible with the current schema and roll back. Verify traffic and both domains. Revert or fix the offending change in GitHub before the next merge. A Worker rollback does not restore D1 or R2.
- **Empty content.** Check `/api/v1/settings` and `/api/v1/programme` for HTTP errors. An empty local database is expected. Run `bun run setup:local` if local tables are missing. On production check Worker logs, bindings and publication status before changing data.

## Database and mail changes

Use numbered SQL files in [db/migrations](../db/migrations). Test on an empty local database and a previously initialized one. `bun run db:migrate:dev` plans changes on shared development. `bun run db:migrate:guarded --yes` applies them there with fingerprints. The runner refuses production targets. Coordinate any required live schema change separately with the database owner, including backup, compatibility and recovery steps. Website builds do not apply SQL migrations.

Use [Mail Desk](../apps/mail-desk/README.md) for Expo setup and the [router guide](../cloudflare/mail-router/README.md) for inbound mail. The mail router can archive to both D1 and legacy Convex. Do not remove legacy resources on the assumption that the website cutover also retired mail dependencies.
