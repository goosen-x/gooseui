import { readFileSync } from "node:fs"
import { join } from "node:path"

export function readGooseUISkill() {
  return readFileSync(join(process.cwd(), "skills/gooseui/SKILL.md"), "utf8")
}

export function readControlAudit() {
  return readFileSync(
    join(process.cwd(), "skills/gooseui/scripts/check-controls.mjs"),
    "utf8",
  )
}

/** The screen check as one file to download: its rules live next to it, so they are put in place of the import. */
export function readScreenCheck() {
  const read = (name: string) =>
    readFileSync(join(process.cwd(), "skills/gooseui/scripts", name), "utf8")
  return read("check-screen.mjs").replace(
    /^import \{[^}]*\} from "\.\/screen-rules\.mjs"\n/m,
    () => `\n${read("screen-rules.mjs")}`,
  )
}
