import { readFileSync } from "node:fs"
import { join } from "node:path"

export function readGooseUISkill() {
  return readFileSync(join(process.cwd(), "skills/gooseui/SKILL.md"), "utf8")
}
