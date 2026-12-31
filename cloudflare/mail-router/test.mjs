import assert from "node:assert/strict"
import router from "./src/index.ts"

const calls = []
const forwarded = []
const tasks = []
const raw = new Response("From: Test <test@example.org>\r\nTo: desk@example.org\r\nMessage-ID: <test@example.org>\r\nSubject: Test\r\n\r\nHello").body
globalThis.fetch = async (url, init) => {
  calls.push([url, JSON.parse(init.body)])
  const failed = url === "second" && calls.filter(([endpoint]) => endpoint === url).length === 1
  return new Response(null, { status: failed ? 503 : 200 })
}
await router.email({ raw, headers: new Headers(), forward: async address => forwarded.push(address) },
  { CONVEX_MAIL_ENDPOINT: "first", MAIL_ARCHIVE_ENDPOINT: "second", MAIL_INGEST_SECRET: "test", FORWARD_TO: "forward@example.org" },
  { waitUntil: task => tasks.push(task) })
await Promise.all(tasks)
assert.deepEqual(forwarded, ["forward@example.org"])
assert.deepEqual(calls.map(([url]) => url), ["first", "second", "second"])
assert.deepEqual(calls[1][1], calls[2][1])
console.log("Archive retry and forwarding passed")
