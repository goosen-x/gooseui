import assert from "node:assert/strict"
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import ts from "typescript"

const module = await import("./standalone.mjs").catch(() => ({}))

function fixture(files) {
  const root = mkdtempSync(join(tmpdir(), "goose-standalone-test-"))
  for (const [name, text] of Object.entries(files)) {
    const path = join(root, name)
    mkdirSync(join(path, ".."), { recursive: true })
    writeFileSync(path, text)
  }
  return root
}

async function evaluate(code) {
  const output = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText
  return import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`)
}

test("standalone output preserves aliased imports when dependencies reuse names", async () => {
  assert.equal(typeof module.prepareStandalone, "function", "standalone preparation is missing")
  const root = fixture({
    "a.ts": 'const label = "A"; export function format(n: number) { return label + n }',
    "b.ts": 'const label = "B"; export function format(n: number) { return label + n }',
    "entry.ts": 'import {format as first} from "./a"; import {format as second} from "./b"; export function render() { return [first(1), second(2)] }',
  })
  try {
    const { code } = module.prepareStandalone(join(root, "entry.ts"), { rootDir: root })
    assert.deepEqual((await evaluate(code)).render(), ["A1", "B2"])
    assert.doesNotMatch(code, /from ["']\.\//)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("renaming a dependency keeps object shorthand keys and public exports", async () => {
  assert.equal(typeof module.prepareStandalone, "function", "standalone preparation is missing")
  const root = fixture({
    "helper.ts": 'const label = "inside"; export function details() { return {label} }',
    "entry.ts": 'import {details} from "./helper"; export const label="outside"; export {details};',
  })
  try {
    const result = await evaluate(module.prepareStandalone(join(root, "entry.ts"), { rootDir: root }).code)
    assert.equal(result.label, "outside")
    assert.deepEqual(result.details(), { label: "inside" })
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("a demo leaves the main component as a separate import", () => {
  assert.equal(typeof module.prepareStandalone, "function", "standalone preparation is missing")
  const root = fixture({
    "component.ts": 'export const Component = () => "component";',
    "demo.ts": 'import {Component} from "./component"; export function Demo(){return Component()}',
  })
  try {
    const { code } = module.prepareStandalone(join(root, "demo.ts"), {
      rootDir: root, externalFiles: { [join(root, "component.ts")]: "./component" },
    })
    assert.match(code, /import\s*\{\s*Component\s*\}\s*from\s*["']\.\/component["']/)
    assert.doesNotMatch(code, /=>\s*["']component["']/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("missing local files fail preparation instead of shipping broken imports", () => {
  assert.equal(typeof module.prepareStandalone, "function", "standalone preparation is missing")
  const root = fixture({ "entry.ts": 'import {Missing} from "@/missing"; export {Missing};' })
  try {
    assert.throws(() => module.prepareStandalone(join(root, "entry.ts"), { rootDir: root }), /Cannot resolve local import/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("entry re-exports retain their public names after local dependencies are inlined", async () => {
  const root = fixture({
    "island.ts": 'export const Client = () => "ready"; export type Options = {enabled: boolean};',
    "entry.ts": 'export { Client as Component, type Options } from "./island";',
  })
  try {
    const { code } = module.prepareStandalone(join(root, "entry.ts"), { rootDir: root })
    assert.equal((await evaluate(code)).Component(), "ready")
    assert.match(code, /export.*Options/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("a client island may import its parent's prop types without creating a runtime cycle", async () => {
  const root = fixture({
    "island.ts": 'import type {Options} from "./entry"; export function island(value: Options){return value.label}',
    "entry.ts": 'import {island} from "./island"; export type Options = {label:string}; export const render=()=>island({label:"ready"});',
  })
  try {
    const { code } = module.prepareStandalone(join(root, "entry.ts"), { rootDir: root })
    assert.equal((await evaluate(code)).render(), "ready")
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("imported shorthand keeps its key and resolves the dependency's renamed binding", async () => {
  const root = fixture({
    "helper.ts": 'export const label="inside";',
    "entry.ts": 'import {label as inner} from "./helper"; export const label="outside"; export const details=()=>({inner});',
  })
  try {
    const output = module.prepareStandalone(join(root, "entry.ts"), { rootDir: root }).code
    assert.deepEqual((await evaluate(output)).details(), { inner: "inside" })
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("computed property expressions use their original local binding", async () => {
  const root = fixture({
    "helper.ts": 'const key="inside"; export const details=()=>({[key]:true});',
    "entry.ts": 'import {details} from "./helper"; export const key="outside"; export {details};',
  })
  try {
    const output = module.prepareStandalone(join(root, "entry.ts"), { rootDir: root }).code
    assert.deepEqual((await evaluate(output)).details(), { inside: true })
  } finally { rmSync(root, { recursive: true, force: true }) }
})

test("unsupported namespace re-exports fail instead of silently changing public exports", () => {
  const root = fixture({ "helper.ts": 'export const value=1;', "entry.ts": 'export * as Helpers from "./helper";' })
  try {
    assert.throws(() => module.prepareStandalone(join(root, "entry.ts"), { rootDir: root }), /Namespace re-exports/)
  } finally { rmSync(root, { recursive: true, force: true }) }
})
