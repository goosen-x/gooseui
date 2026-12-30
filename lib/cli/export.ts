import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import type { SiteDocument } from "../builder/document"
import { buildExport, verifyExport } from "../builder/export/generate.server"
import {
  type ExportFile,
  exportNotes,
  exportWarnings,
} from "../builder/export/manifest"
import { fail } from "./output"
import { checkEmpty, checkPath } from "./project-file"

async function destination(dir: string) {
  // checkPath also checks every parent for links, including dir itself.
  await checkPath(join(dir, "gooseui.project.json"))
  await checkEmpty(dir)
}

export async function writeExport(dir: string, files: ExportFile[]) {
  verifyExport(files)
  await destination(dir)
  const parent = dirname(dir)
  await mkdir(parent, { recursive: true })
  const stage = await mkdtemp(join(parent, ".gooseui-export-"))
  try {
    for (const { path, content } of files) {
      const dest = join(stage, path)
      await mkdir(dirname(dest), { recursive: true })
      await writeFile(dest, content, { flag: "wx", mode: 0o644 })
    }
    // Publish the complete sibling directory in one operation. rename refuses
    // a nonempty destination even if a file arrived after this last check.
    await destination(dir)
    await rename(stage, dir)
  } finally {
    await rm(stage, { recursive: true, force: true })
  }
}

export async function exportProject(
  doc: SiteDocument,
  file: string,
  out: string,
  dryRun: boolean,
) {
  const dir = resolve(out)
  if (dir === dirname(resolve(file))) fail(3, "project_directory", "out")
  await destination(dir)
  const files = buildExport(doc, "local")
  const resources = exportNotes(doc)
  if (!dryRun) await writeExport(dir, files)
  return {
    changed: !dryRun,
    data: {
      directory: dir,
      dryRun,
      files: files.map((f) => f.path),
      resources,
      warnings: exportWarnings(resources, doc.locale === "ru"),
    },
  }
}
