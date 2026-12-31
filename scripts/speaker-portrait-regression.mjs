import assert from "node:assert/strict"
import { Database } from "bun:sqlite"
import api from "../server/app.ts"

const db = new Database(":memory:")
db.exec(await Bun.file("db/migrations/0001_init.sql").text())
db.exec("INSERT INTO assets VALUES ('a','images/a.jpg','a.jpg','image/jpeg',100,'Portrait','portrait','published',NULL,1)")
const env = {
  ADMIN_API_TOKEN: "local-test",
  DB: {
    prepare(sql) {
      const statement = db.prepare(sql)
      return {
        bind: (...args) => ({
          first: () => statement.get(...args),
          run: () => statement.run(...args),
          all: () => ({ results: statement.all(...args) }),
        }),
      }
    },
  },
}
async function save(fields, status = 200) {
  const response = await api.request("/api/v1/admin/cms/save", {
    method: "POST",
    headers: { authorization: "Bearer local-test", "content-type": "application/json" },
    body: JSON.stringify({ category: "speaker", title: "Test", slug: "test", status: "published", ...fields }),
  }, env)
  assert.equal(response.status, status)
  return response.json()
}
async function check(url) {
  const response = await api.request("/api/v1/cms/published?category=speaker", {}, env)
  const [entry] = await response.json()
  assert.equal(entry.imageUrl, url)
}
const imageStorageId = "images/a.jpg"
const url = "/api/v1/files/images%2Fa.jpg"
const { _id: id } = await save({ imageStorageId })
await check(url)
await save({ id, imageStorageId: "missing" }, 400)
await save({ id, title: "Edited" })
await check(url)
await save({ id, imageStorageId: null })
await check(null)
await save({ id, imageStorageId })
await check(url)
db.close()
