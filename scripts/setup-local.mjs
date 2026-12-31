// Initialize the same local D1 simulation as the Vite plugin. No remote mode.
import { randomBytes } from "node:crypto"
import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { DEVELOPMENT } from "./d1-target.mjs"

const root = fileURLToPath(new URL("../", import.meta.url))
const secret = () => randomBytes(32).toString("hex")
try {
  writeFileSync(
    new URL("../.dev.vars", import.meta.url),
    [
      `ADMIN_API_TOKEN=${secret()}`,
      `MAIL_INGEST_SECRET=${secret()}`,
      `BETTER_AUTH_SECRET=${secret()}`,
      "RESEND_API_KEY=",
      "ALLOW_INITIAL_ADMIN_SIGNUP=false",
      "",
    ].join("\n"),
    { flag: "wx", mode: 0o600 }
  )
  console.log(
    "Created .dev.vars with local credentials and mail delivery disabled."
  )
} catch (error) {
  if (error.code !== "EEXIST") throw error
  console.log("Keeping existing .dev.vars.")
}

// The pinned cf CLI can hang after reading an existing Vite simulation.
// Use the installed Wrangler migration runner only for the local SQLite store.
// Keep its generated config out of the root so it cannot affect Workers Builds.
mkdirSync(new URL("../.cloudflare/", import.meta.url), { recursive: true })
writeFileSync(
  new URL("../.cloudflare/local-db.json", import.meta.url),
  JSON.stringify({
    name: "summit-website-dev",
    d1_databases: [
      {
        binding: "DB",
        database_name: DEVELOPMENT.databaseName,
        database_id: DEVELOPMENT.databaseId,
        migrations_dir: "../db/migrations",
      },
    ],
  })
)
execFileSync(
  "./node_modules/.bin/wrangler",
  [
    "d1",
    "migrations",
    "apply",
    "DB",
    "--local",
    "--config",
    ".cloudflare/local-db.json",
    "--persist-to",
    ".cloudflare/state",
  ],
  {
    cwd: root,
    env: { ...process.env, CI: "1" },
    stdio: ["ignore", "inherit", "inherit"],
  }
)
