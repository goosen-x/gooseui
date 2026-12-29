import { createHash } from "node:crypto"
import type { CoreChange, ProjectCore } from "../builder/core"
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
  return commitChange(core, doc, file, bytes, change, edit.revision, dryRun)
}

export async function commitChange(
  core: ProjectCore,
  doc: SiteDocument,
  file: string,
  bytes: string,
  change: Extract<CoreChange, { type: "auto" | "company" | "replace" | "add" }>,
  expected: string | undefined,
  dryRun: boolean,
) {
  const result = core.applyChange(doc, change)
  if (!result.ok)
    throw new CliError(1, result.issues, { alternatives: result.alternatives })
  const revision = createHash("sha256")
    .update(JSON.stringify([bytes, change, result.value]))
    .digest("hex")
  if (expected && expected !== revision) fail(3, "project_changed", "project")
  let details: Record<string, unknown>
  if (change.type === "auto") {
    details = {
      layouts: core
        .recommend(doc, change.width)
        .filter((l) => change.id === undefined || l.id === change.id),
    }
  } else if (change.type === "company") {
    details = {
      fields: Object.keys(result.value.content)
        .filter(
          (k) =>
            JSON.stringify(doc.content[k]) !==
            JSON.stringify(result.value.content[k]),
        )
        .map((k) => "content." + k)
        .concat(
          doc.pages[0].title !== result.value.pages[0].title
            ? ["pages.0.title"]
            : [],
          doc.pages[0].sections.at(-1)?.variant !==
            result.value.pages[0].sections.at(-1)?.variant
            ? [
                "pages.0.sections." +
                  (doc.pages[0].sections.length - 1) +
                  ".variant",
              ]
            : [],
        ),
    }
  } else {
    const { id } = change
    const from = doc.pages[0].sections.find((s) => s.id === id)
    const section = result.value.pages[0].sections.find((s) => s.id === id)!
    const fields = from
      ? Object.keys(section).filter(
          (k) =>
            section[k as keyof typeof section] !== from[k as keyof typeof from],
        )
      : ["sections", "content." + id]
    details = {
      id,
      from: from?.variant,
      to: section.variant,
      before: "before" in change ? change.before : undefined,
      fields,
    }
  }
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
      ...details,
      dryRun,
      wouldChange: result.changed,
    },
  }
}
