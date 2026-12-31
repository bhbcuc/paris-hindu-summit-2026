// Run from the repository root with Bun. No network or persistent DB.
import { mock } from "bun:test"
import { Database } from "bun:sqlite"
import { readdirSync } from "node:fs"
const identity = async () => ({
  user: { id: "test", email: "test@example.org" },
})
mock.module(process.cwd() + "/server/auth.ts", () => ({
  adminIdentity: identity,
  mailIdentity: identity,
  getAuth: () => {},
}))
const { default: api } = await import(process.cwd() + "/server/app.ts")
const db = new Database(":memory:")
for (const f of readdirSync("db/migrations")
  .filter((f) => f.endsWith(".sql"))
  .sort())
  db.exec(await Bun.file("db/migrations/" + f).text())
let queries = 0,
  sends = []
globalThis.fetch = async (u, o) => {
  sends.push(JSON.parse(o.body))
  return Response.json({ id: "fake-" + sends.length })
}
const env = {
  RESEND_API_KEY: "fake",
  DB: {
    prepare(sql) {
      queries++
      const s = db.prepare(sql)
      const bind = (...a) => ({
        first: () => s.get(...a),
        run: () => Promise.resolve(s.run(...a)),
        all: () => ({ results: s.all(...a) }),
      })
      return { bind, ...bind() }
    },
  },
}
import assert from "node:assert/strict"
env.DB.batch = (statements) =>
  db.transaction(() => statements.map((s) => s.run()))()
env.MAIL_INGEST_SECRET = "test"
async function call(path, body, status = 200, method = body ? "POST" : "GET") {
  queries = 0
  const response = await api.request(
    "/api/v1/" + path,
    {
      method,
      headers: {
        "content-type": "application/json",
        "x-mail-ingest-secret": "test",
      },
      body: JSON.stringify(body),
    },
    env
  )
  const data = await response.text()
  assert.equal(response.status, status, path + " " + data.slice(0, 200))
  return JSON.parse(data)
}
const request = {
  type: "registration",
  firstName: "Example",
  email: "test@example.org",
  consent: true,
  attendingAs: "Delegate",
}
const settings = await call("admin/settings/save", { eventName: "Example" })
await call("submissions", request, 409)
db.run(
  "INSERT INTO assets VALUES ('logo','images/logo.jpg','logo.jpg','image/jpeg',10,'Brand','logo','published',NULL,1)"
)
await call("admin/settings/save", {
  ...settings,
  registrationOpen: true,
  logoStorageId: "images/logo.jpg",
})
await call("admin/settings/save", { revision: "0" }, 409)
await call("admin/assets/logo", undefined, 409, "DELETE")
const reg = await call("submissions", request)
assert.equal(reg.accepted, true)
const [row] = await call("admin/submissions")
assert.equal(row.attendingAs, "Delegate")
assert.equal(row.reference, reg.reference)
await call("submissions", { ...request, type: "contact" }, 429)
const mail = {
  to: "to@example.org",
  cc: "cc@example.org",
  subject: "Example",
  text: "test",
  inReplyTo: "<abc@example.org>",
  operationId: "one",
}
await call(
  "admin/mail/send",
  { ...mail, attachments: [{ storageId: "missing" }] },
  400
)
await call("admin/mail/send", { ...mail, to: "bad,to@example.org" }, 400)
assert.equal(sends.length, 0)
const sent = await call("admin/mail/send", mail)
assert.equal(sent.recipientCount, 2)
assert.equal(sends[0].headers["In-Reply-To"], mail.inReplyTo)
assert.equal((await call("admin/mail/send", mail)).messageId, sent.messageId)
assert.equal(sends.length, 1)
assert.equal(
  (
    await call("mail/delivery", {
      "message-id": sent.providerMessageId,
      event: "delivered",
      email: mail.to,
    })
  )[0].matched,
  true
)
db.run("INSERT INTO mailDispatches VALUES ('existing','existing',298,?)", [
  Date.now(),
])
assert.equal((await call("admin/mail/allowance")).remaining, 0)
await call("admin/mail/send", { ...mail, operationId: "two" }, 429)
assert.equal(sends.length, 1)
const inbound = {
  messageId: "incoming",
  fromAddress: mail.to,
  attachments: [{ fileName: "a.txt", byteSize: 3, mimeType: "text/plain" }],
}
const received = await call("mail/inbound", inbound)
assert.equal((await call("mail/inbound", inbound)).duplicate, true)
for (let i = 0; i < 98; i++)
  db.run(
    "INSERT INTO mailMessages (id,messageId,direction,fromAddress,toAddresses,subject,textBody,deliveryStatus,isRead,createdAt,updatedAt) VALUES (?, ?, 'incoming','test@example.org','[]','title','message','received',0,1,1)",
    ["msg" + i, "m" + i]
  )
assert.equal((await call("admin/mail/messages")).length, 100)
assert.equal(queries, 2)
const page = await call("admin/mail/messages?summary=1&limit=10")
assert.equal(queries, 1)
assert.equal(
  (await call("admin/mail/messages?before=" + page.at(-1)._id)).length,
  90
)
assert.equal(
  (await call("admin/mail/messages?id=" + received.id))[0].attachments.length,
  1
)
const day = { slug: "day1", tabLabel: "Day", status: "published" }
const d = await call("admin/programme/days/save", day)
await call("admin/programme/sessions/save", {
  daySlug: "day1",
  slug: "session",
  title: "test",
  status: "published",
})
await call(
  "admin/programme/days/save",
  { ...day, id: d._id, slug: "changed" },
  409
)
await call("admin/programme/days/" + d._id, undefined, 409, "DELETE")
await call("admin/programme/days/save", { ...day, slug: "day2" })
assert.equal(
  (await call("programme")).find((x) => x.slug === "day1").sessions.length,
  1
)
assert.equal(queries, 2)
await call(
  "admin/cms/save",
  {
    category: "speaker",
    title: "Test",
    body: "x".repeat(5500),
    status: "published",
  },
  400
)
const series = await call("admin/charts/series/save", {
  slug: "one",
  title: "Chart",
  status: "published",
})
await call("admin/charts/points/save", {
  seriesSlug: "one",
  label: "test",
  value: 0,
})
assert.equal((await call("charts"))[0].points[0].value, 0)
await call("admin/charts/series/" + series._id, undefined, 409, "DELETE")
const section = await call("admin/media/sections/save", {
  slug: "demo",
  name: "Demo",
  status: "published",
})
await call("admin/media/sections/save", {
  id: section._id,
  slug: "new",
  name: "Demo",
  status: "published",
})
assert.equal((await call("media"))[0].slug, "new")

assert.equal((await call("admin/mail/messages?summary=1&search=title")).length,98)
assert.equal((await call("admin/mail/messages?summary=1&search=missingphrase")).length,0)
db.run("DELETE FROM mailDispatches WHERE id='existing'")
const lost = {...mail,operationId:"lost"}
globalThis.fetch = async () => {throw new Error("response lost")}
await call("admin/mail/send",lost,502)
await call("admin/mail/send",lost,409)
assert.equal((await call("admin/mail/allowance")).used,4)
console.log("Workflow regressions passed")
