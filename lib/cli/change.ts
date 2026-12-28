import { createHash } from "node:crypto"
import type { ProjectCore } from "../builder/core"
import { type SiteDocument, serializeProject } from "../builder/document"
import type { Change } from "../builder/operations"
import { businessExample } from "../builder/presets/local-business"
import { CliError, fail } from "./output"
import { parseJson, readText, saveProject } from "./project-file"

type Edit = {
  command: "add" | "replace"
  id: string
  variant: string
  before?: string
  content?: string
  revision?: string
  dryRun: boolean
}

async function example(core: ProjectCore, doc: SiteDocument, edit: Edit) {
  const variants = core.listVariants()
  const category = variants.find((v) => v.id === edit.variant)?.category
  if (!category) fail(1, "unknown_variant", "variant")
  if (edit.content) return parseJson(await readText(edit.content))
  const sample = businessExample(category, doc.locale)
  if (sample) return sample
  const source = doc.pages[0].sections.find((s) =>
    variants.some((v) => v.id === s.variant && v.category === category),
  )
  if (!source) fail(2, "provide_content_file", "--content")
  return structuredClone(doc.content[source.contentId])
}

export async function changeProject(
  core: ProjectCore,
  doc: SiteDocument,
  file: string,
  bytes: string,
  edit: Edit,
) {
  const { command, id, variant, before, dryRun } = edit
  const change: Change =
    command === "replace"
      ? { type: command, id, variant }
      : {
          type: command,
          id,
          variant,
          before,
          content: await example(core, doc, edit),
        }
  const revision = createHash("sha256")
    .update(JSON.stringify([bytes, change]))
    .digest("hex")
  if (edit.revision && edit.revision !== revision)
    fail(3, "project_changed", "project")
  const result = core.applyChange(doc, change)
  if (!result.ok)
    throw new CliError(1, result.issues, { alternatives: result.alternatives })
  const from = doc.pages[0].sections.find((s) => s.id === id)
  const section = result.value.pages[0].sections.find((s) => s.id === id)!
  const fields = from
    ? Object.keys(section).filter(
        (k) =>
          section[k as keyof typeof section] !== from[k as keyof typeof from],
      )
    : ["sections", "content." + id]
  if (result.changed && !dryRun)
    await saveProject(
      file,
      bytes,
      serializeProject(result.value),
      core.parseProject,
    )
  return {
    changed: result.changed && !dryRun,
    data: {
      file,
      revision,
      id,
      from: from?.variant,
      to: variant,
      before,
      fields,
      dryRun,
      wouldChange: result.changed,
    },
  }
}
