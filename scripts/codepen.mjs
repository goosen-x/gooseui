import { createHash } from "node:crypto"
import { readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import assert from "node:assert/strict"

const require = createRequire(import.meta.url)
const { codePenPayload } = require("../components/docs/html-snippet.ts")
const { HTML_SNIPPETS } = require("../components/docs/html-snippets.generated.ts")
const file = "review/codepen.json"
const fields = ["html", "css", "js"]

export function isGoosePen(url) {
  return typeof url === "string" && /^https:\/\/codepen\.io\/gooselabs\/pen\/[a-zA-Z0-9]+$/.test(url)
}

// CodeMirror represents some spaces as NBSP. Keep whitespace inside lines intact.
function source(pen) {
  return fields.map((key) => {
    assert.equal(typeof pen[key], "string", "Missing CodePen field " + key)
    return pen[key].replace(/\r\n?/g, "\n").replaceAll("\u00a0", " ").trim()
  })
}

export function fingerprint(slug, url, snippet) {
  const panelText = source(codePenPayload(slug, snippet, false))
  return createHash("sha256")
    .update(JSON.stringify([slug, url, ...panelText]))
    .digest("hex")
}

export function verifiedPen(slug, saved, records) {
  const snippet = Object.hasOwn(HTML_SNIPPETS, slug) && HTML_SNIPPETS[slug]
  assert(snippet, "Unknown HTML example: " + slug)
  assert(isGoosePen(saved.url), "Expected https://codepen.io/gooselabs/pen/<id>")
  for (const [other, pen] of Object.entries(records)) {
    if (other !== slug) assert.notEqual(pen.url, saved.url, "Already used by " + other)
  }
  const actual = source(saved)
  const expected = source(codePenPayload(slug, snippet, false))
  for (const [i, field] of fields.entries()) {
    assert(actual[i] === expected[i], slug + ": saved CodePen differs in " + field)
  }
  return { url: saved.url, sha256: fingerprint(slug, saved.url, snippet) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [slug, input] = process.argv.slice(2)
  assert(slug && input, "Usage: pnpm codepen:verify <slug> <saved-pen.json>")
  const records = JSON.parse(readFileSync(file, "utf8"))
  const saved = JSON.parse(readFileSync(input, "utf8"))
  records[slug] = verifiedPen(slug, saved, records)
  const sorted = Object.fromEntries(
    Object.keys(records)
      .sort()
      .map((key) => [key, records[key]]),
  )
  writeFileSync(file, JSON.stringify(sorted, null, 2) + "\n")
  console.log(slug, "matches saved editor contents at", saved.url)
}
