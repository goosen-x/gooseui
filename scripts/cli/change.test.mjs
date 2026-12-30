import test from "node:test"
import assert from "node:assert/strict"
import { join } from "node:path"
import { readFileSync, writeFileSync, statSync, symlinkSync } from "node:fs"
import { cli, temp } from "./helpers.mjs"

function project(t) {
  const dir = temp(t),
    file = join(dir, "gooseui.project.json")
  cli(0, "create", dir)
  const read = () => readFileSync(file, "utf8")
  const run = (status, ...args) => cli(status, ...args, "--project", file)
  return { dir, file, read, run }
}

test("edit by section id, preserve links and skip identical writes", (t) => {
  const { run, read, file } = project(t)
  const initial = read()
  const preview = run(0, "replace", "top", "header-20", "--dry-run")
  assert.equal(read(), initial)
  assert.equal(preview.data.from, "header-16")
  assert.equal(preview.changed, false)
  assert.equal(run(0, "replace", "top", "header-20").changed, true)
  const stamp = statSync(file).mtimeMs
  assert.equal(run(0, "replace", "top", "header-20").changed, false)
  assert.equal(statSync(file).mtimeMs, stamp)
  const add = ["add", "benefits-02", "--id", "prevention", "--before", "bottom"]
  assert.equal(run(0, ...add, "--dry-run").data.id, "prevention")
  run(0, ...add)
  assert.deepEqual(
    JSON.parse(read()),
    JSON.parse(
      readFileSync(
        new URL("./fixtures/clinic.ru.json", import.meta.url),
        "utf8",
      ),
    ),
  )
  run(0, "replace", "prevention", "benefits-03")
  const doc = JSON.parse(read())
  assert.deepEqual(
    doc.pages[0].sections.map((s) => s.variant),
    ["header-20", "hero-02", "benefits-01", "benefits-03", "footer-01"],
  )
  assert.deepEqual(doc.content.top, JSON.parse(initial).content.top)
  assert.notDeepEqual(doc.content.services, doc.content.prevention)
  run(1, ...add)
})

test("invalid changes and links never overwrite the original", (t) => {
  const { run, read, file, dir } = project(t)
  const initial = read()
  run(1, "replace", "unknown", "header-20")
  run(1, "replace", "top", "hero-02")
  run(1, "add", "header-16", "--id", "another")
  run(1, "add", "benefits-01", "--id", "another", "--before", "missing")
  run(2, "add", "benefits-01")
  const failure = run(1, "replace", "start", "hero-15")
  assert(failure.issues.some((i) => i.path.includes("images")))
  assert(failure.data.alternatives.length)
  const link = join(dir, "link.json")
  symlinkSync(file, link)
  cli(3, "replace", "top", "header-20", "--project", link)
  assert.equal(read(), initial)
  const doc = JSON.parse(initial)
  Object.assign(doc.content.top, {
    cart: { href: "/" },
    signIn: { label: "login", href: "/" },
    searchAction: "/",
    cta: doc.content.start.action,
  })
  const bad = JSON.stringify(doc)
  writeFileSync(file, bad)
  const report = run(1, "replace", "top", "header-20")
  assert(
    report.issues.some(
      (i) => i.code === "too_many_actions" && i.fields.length === 4,
    ),
  )
  assert.equal(read(), bad)
})

test("accept explicit section content from a file", (t) => {
  const { dir, run, read } = project(t)
  const source = join(dir, "services.json")
  const content = JSON.parse(read()).content.services
  content.title = "Other services"
  writeFileSync(source, JSON.stringify(content))
  run(0, "add", "benefits-01", "--id", "other", "--content", source)
  assert.deepEqual(JSON.parse(read()).content.other, content)
})
test("a revision protects the preview including external content", (t) => {
  const { file, dir, run, read } = project(t)
  const path = join(dir, "section.json")
  const content = JSON.parse(read()).content.services
  writeFileSync(path, JSON.stringify(content))
  const args = ["add", "benefits-01", "--id", "other", "--content", path]
  const { revision } = run(0, ...args, "--dry-run").data
  assert.match(revision, /^[a-f0-9]{64}$/)
  writeFileSync(path, JSON.stringify({ ...content, title: "edited" }))
  run(3, ...args, "--if-revision", revision)
  const next = run(0, ...args, "--dry-run").data.revision
  writeFileSync(file, read() + " ")
  run(3, ...args, "--if-revision", next)
  run(0, ...args, "--if-revision", run(0, ...args, "--dry-run").data.revision)
})
test("reject invalid UTF-8 before parsing or editing", (t) => {
  const { file, read, run } = project(t)
  const buf = Buffer.from(read())
  buf[buf.indexOf("Демо")] = 255
  writeFileSync(file, buf)
  run(1, "replace", "top", "header-20")
  assert.deepEqual(readFileSync(file), buf)
})
