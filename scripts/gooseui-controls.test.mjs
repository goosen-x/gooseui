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

test("links, generic Buttons and icon wrappers still need specialized controls", (t) => {
  const result = audit(t, {
    "footer.tsx": `
 const up=()=>window.scrollTo({top:0, behavior:'smooth'})
 export default () => <>
 <a href="#top">Наверх ↑</a>
 <Link href="#home" aria-label="Back to top"/>
 <Button onClick={up}><ArrowUp/></Button>
 <Button onClick={()=>navigator.clipboard.writeText(code)}>Copy</Button>
 <Button aria-controls="nav"><Menu/></Button>
 <ScrollToTopPill label="Наверх"/>
 <a href="#top">TAKT</a></>`,
  })
  assert.equal(result.status, 1, result.stderr)
  assert.equal(result.stderr.match(/scroll-to-top/g)?.length, 3)
  assert.match(result.stderr, /copy-button/)
  assert.match(result.stderr, /burger-button/)
  assert.match(result.stdout, /5 control candidates/)
})

test("a new, unrecognized action in a nested page requires a fresh review", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "gooseui-flow-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, "footer.tsx")
  const ledger = join(dir, "review.json")
  const theme = join(dir, "theme.css")
  const scan = (...args) =>
    spawnSync(
      process.execPath,
      ["skills/gooseui/scripts/check-controls.mjs", ...args, dir],
      { encoding: "utf8" },
    )
  writeFileSync(file, 'export default () => <a href="#work">Работы</a>')
  const initial = scan("--inventory")
  assert.equal(initial.status, 0, initial.stderr)
  assert.equal(JSON.parse(initial.stdout).length, 1)
  writeFileSync(ledger, initial.stdout)
  assert.equal(scan("--review", ledger).status, 0)
  writeFileSync(
    file,
    'export default () => <><a href="#work">Работы</a><Button onClick={surprise}>Новое действие</Button></>',
  )
  const changed = scan("--review", ledger)
  assert.equal(changed.status, 1)
  assert.match(changed.stderr, /unreviewed interaction/)
  writeFileSync(theme, ":root { --radius: 1rem; }")
  assert.equal(scan("--theme", theme).status, 1)
  writeFileSync(
    theme,
    ":root{--radius:.625rem}@theme inline {" +
      ["sm", "md", "lg", "xl"]
        .map((k) => "--radius-" + k + ":var(--radius);")
        .join("") +
      "}",
  )
  assert.equal(scan("--theme", theme).status, 0)
})

test("scroll placement overrides require a fresh review, including aliases", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "gooseui-top-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, "page.tsx")
  const ledger = join(dir, "review.json")
  const scan = (...args) =>
    spawnSync(
      process.execPath,
      ["skills/gooseui/scripts/check-controls.mjs", ...args, file],
      { encoding: "utf8" },
    )
  const source = (attrs) =>
    `import {ScrollToTopPill as Up} from "@/components/ui/scroll-to-top"
     export default () => <Up label="Наверх" ${attrs}/>`
  writeFileSync(file, source(""))
  const baseline = scan("--inventory")
  assert.equal(baseline.status, 0)
  writeFileSync(ledger, baseline.stdout)
  assert.equal(scan("--review", ledger).status, 0)
  for (const attrs of [
    'className="static"',
    'style={{position:"relative"}}',
    "threshold={9999}",
  ]) {
    writeFileSync(file, source(attrs))
    const result = scan("--review", ledger)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /unreviewed interaction/)
  }
})

test("the first scan rejects changed viewport placement even before review", (t) => {
  const result = audit(t, {
    "page.tsx": `
      import { ScrollToTopPill as Up } from "@/components/ui/scroll-to-top"
      import { DialogContent as Panel } from "@/components/ui/dialog"
      export default () => <>
        <Up className="shrink-0 md:!static" />
        <Up style={{ position: "relative" }} />
        <Panel className="absolute" />
        <footer><Up /></footer>
        <Up className="text-primary" />
        <Up target="#results" className="absolute" />
        <Panel className="[&_svg]:absolute" />
      </>`,
  })
  assert.equal(result.status, 1, result.stderr)
  assert.equal(result.stderr.match(/preserve fixed positioning/g)?.length, 3)
  assert.match(result.stderr, /outside the footer/)
  assert.match(result.stdout, /4 control candidates/)
})

test("changes to other installed controls require review without exposing prop values", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "gooseui-props-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, "page.tsx")
  const ledger = join(dir, "review.json")
  const scan = (...args) =>
    spawnSync(
      process.execPath,
      ["skills/gooseui/scripts/check-controls.mjs", ...args, file],
      { encoding: "utf8" },
    )
  const source = (attrs) =>
    `import {Select as Picker} from "@/components/ui/select"
     export default () => <Picker defaultValue="private example" ${attrs}/>`
  writeFileSync(file, source('className="base"'))
  const baseline = scan("--inventory")
  assert.equal(baseline.status, 0)
  assert.doesNotMatch(baseline.stdout, /private example/)
  writeFileSync(ledger, baseline.stdout)
  assert.equal(scan("--review", ledger).status, 0)
  for (const attrs of [
    'className="pointer-events-none"',
    'className="base" style={{display:"none"}}',
    'className="base" disabled',
  ]) {
    writeFileSync(file, source(attrs))
    const result = scan("--review", ledger)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /unreviewed interaction/)
  }
})
