import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

function audit(t, sources) {
  const dir = mkdtempSync(join(tmpdir(), "gooseui-audit-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const files = Object.entries(sources).map(([name, text]) => {
    const file = join(dir, name)
    writeFileSync(file, text)
    return file
  })
  return spawnSync(
    process.execPath,
    ["skills/gooseui/scripts/check-controls.mjs", ...files],
    { encoding: "utf8" },
  )
}

test("a registry import does not excuse a raw control in another view", (t) => {
  const result = audit(t, {
    "page.tsx":
      'import {Button} from "@/components/ui/button"; export default () => <Button/>',
    "booking.tsx":
      'export const Modal = () => <dialog>\n<select><option>Услуга</option></select>\n<input type={"range"}/></dialog>',
    "more.jsx":
      'const X = () => <><details/><div role="combobox"/><span onClick={toggle}/>{React.createElement("button")}</>',
  })
  assert.equal(result.status, 1, result.stderr)
  for (const expected of [
    "booking.tsx:2:1 <select>",
    "dialog",
    "compare-slider",
    "details-accordion",
    "combobox",
    "<span>",
    "<button>",
  ])
    assert(result.stderr.includes(expected), result.stderr)
})

test("allows composition, links, hidden values and markup in strings", (t) => {
  const result = audit(t, {
    "flow.tsx": `
    import {Select, SelectOption} from "@/components/ui/select"
    const text = "<button/>"
    export const Form = () => <section>
      <a href="#work" onClick={close}>Работы</a>
      <input type="hidden" name="id"/>
      <Select><SelectOption value="1">Услуга</SelectOption></Select>
    </section>
  `,
  })
  assert.equal(result.status, 0, result.stderr)
})

test("empty or unparsable input cannot pass", (t) => {
  assert.equal(audit(t, {}).status, 2)
  assert.equal(audit(t, { "broken.tsx": "const el = <div>" }).status, 2)
})
