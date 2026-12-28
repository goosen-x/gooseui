import { mkdir } from "node:fs/promises"
import { join, resolve } from "node:path"
import type { ProjectCore } from "../builder/core"
import { serializeProject } from "../builder/document"
import { fail } from "./output"
import { checkEmpty, checkPath, saveProject } from "./project-file"

export async function create(
  core: ProjectCore,
  directory: string,
  preset = "local-business",
  locale = "ru",
  dryRun = false,
) {
  if (locale !== "ru" && locale !== "en") fail(2, "invalid_locale", "locale")
  const doc = core.createProject(preset, locale)
  const dir = resolve(directory)
  const file = join(dir, "gooseui.project.json")
  await checkPath(file)
  await checkEmpty(dir)
  if (!dryRun) {
    await mkdir(dir, { recursive: true })
    await saveProject(file, null, serializeProject(doc), core.parseProject)
  }
  return { changed: !dryRun, data: { files: [file], locale, preset, dryRun } }
}
