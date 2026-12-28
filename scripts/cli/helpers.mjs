import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
export function temp(t) {
  const d = mkdtempSync(join(tmpdir(), "goose-test-"))
  t.after(() => rmSync(d, { recursive: true, force: true }))
  return d
}
export const entry = ["--import", "tsx", "scripts/gooseui.ts"]
export function cli(status, ...args) {
  const p = spawnSync(process.execPath, [...entry, ...args, "--json"], {
    encoding: "utf8",
    timeout: 12000,
    stdio: ["ignore", "pipe", "pipe"],
  })
  assert.equal(p.status, status, p.stderr + p.stdout)
  const out = JSON.parse(p.stdout)
  assert.deepEqual(Object.keys(out).sort(), [
    "changed",
    "command",
    "data",
    "issues",
    "ok",
  ])
  assert.equal(out.ok, status === 0)
  return out
}
