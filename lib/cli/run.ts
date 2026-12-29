import { stat } from "node:fs/promises"
import { parseArgs } from "node:util"
import { version } from "../../package.json"
import type { Company } from "../builder/company"
import type { ProjectCore } from "../builder/core"
import { ProjectError } from "../builder/document"
import { maxInput } from "../builder/export/manifest"
import { changeProject, commitChange } from "./change"
import { create } from "./create"
import { CliError, fail, type IO, output, type Report } from "./output"
import { checkPath, parseJson, readText } from "./project-file"

const help = `GooseUI local project CLI
  create <directory> [--preset local-business] [--locale ru|en] [--dry-run]
  list [--category headers]
  check [--project gooseui.project.json] [--release]
  export --out <directory> [--project gooseui.project.json] [--dry-run]
  add <variant> --id <section> [--before <section>] [--content <file>]
  replace <section> <variant>
  auto [--id <section>] [--width 1280]
  company --content <fields.json>
  All edits accept --project <file> and --dry-run. Use --if-revision <hash> to apply a preview.
  --help | --version
Use --json for one machine-readable result. Release checks flag demo content, missing resources, unresolved links and disconnected forms.
Document checks do not test a running website or form delivery.`

function args(argv: string[]) {
  const flag = { type: "boolean" } as const
  const value = { type: "string" } as const
  const { values, positionals, tokens } = parseArgs({
    args: argv,
    tokens: true,
    allowPositionals: true,
    options: {
      json: flag,
      help: flag,
      version: flag,
      category: value,
      project: value,
      out: value,
      release: flag,
      width: value,
      id: value,
      before: value,
      content: value,
      preset: value,
      locale: value,
      "dry-run": flag,
      "if-revision": value,
    },
  })
  const [name, ...params] = positionals
  const command = values.help ? "help" : values.version ? "version" : name
  const options: Record<string, string[]> = {
    help: ["help"],
    version: ["version"],
    list: ["category"],
    auto: ["if-revision", "project", "dry-run", "id", "width"],
    company: ["if-revision", "project", "dry-run", "content"],
    add: ["if-revision", "project", "dry-run", "id", "before", "content"],
    replace: ["if-revision", "project", "dry-run"],
    create: ["preset", "locale", "dry-run"],
    check: ["project", "release"],
    export: ["project", "out", "dry-run"],
  }
  if (!Object.hasOwn(options, command)) fail(2, "unknown_command", "command")
  const allowed = new Set(["json", ...options[command]])
  for (const token of tokens) {
    if (
      token.kind === "option" &&
      (!allowed.delete(token.name) || token.value?.trim() === "")
    )
      fail(2, "invalid_option", token.name)
  }
  if (
    params.length !==
      (command === "replace"
        ? 2
        : command === "create" || command === "add"
          ? 1
          : 0) ||
    (command === "company" && !values.content) ||
    (command === "auto" &&
      values.width !== undefined &&
      (!Number.isSafeInteger(Number(values.width)) ||
        Number(values.width) < 1)) ||
    (command === "add" && !values.id) ||
    (command === "export" && !values.out) ||
    params.some((p) => !p.trim()) ||
    ((values.help || values.version) && name)
  )
    fail(2, "invalid_arguments", "command")
  return { values, command, params }
}
async function execute(
  { values, command, params }: ReturnType<typeof args>,
  core: ProjectCore,
): Promise<Report> {
  if (command === "help") return { data: { help } }
  if (command === "version") return { data: { version } }
  if (command === "list") {
    const category = values.category === "headers" ? "header" : values.category
    const variants = core
      .listVariants()
      .filter((v) => !category || v.category === category)
    if (!variants.length) fail(2, "unknown_category", "category")
    return { data: { variants } }
  }
  if (command === "create")
    return create(
      core,
      params[0],
      values.preset,
      values.locale,
      values["dry-run"],
    )
  const file = values.project ?? "gooseui.project.json"
  await checkPath(file)
  if (command === "export" && (await stat(file)).size > maxInput)
    fail(1, "too_large", "project")
  const bytes = await readText(file)
  const doc = core.parseProject(parseJson(bytes))
  if (command === "export") {
    const { exportProject } = await import("./export")
    return exportProject(doc, file, values.out!, !!values["dry-run"])
  }
  if (command === "auto" || command === "company") {
    const change =
      command === "auto"
        ? ({
            type: command,
            id: values.id,
            width: Number(values.width ?? 1280),
          } as const)
        : ({
            type: command,
            values: parseJson(await readText(values.content!)) as Company,
          } as const)
    return commitChange(
      core,
      doc,
      file,
      bytes,
      change,
      values["if-revision"],
      !!values["dry-run"],
    )
  }
  if (command === "add" || command === "replace")
    return changeProject(core, doc, file, bytes, {
      command,
      id: command === "add" ? values.id! : params[0],
      variant: params.at(-1)!,
      before: values.before,
      content: values.content,
      revision: values["if-revision"],
      dryRun: !!values["dry-run"],
    })
  const issues = values.release ? core.audit(doc) : []
  if (issues.length) throw new CliError(1, issues)
  return {
    data: {
      file,
      sections: doc.pages[0].sections.length,
      locale: doc.locale,
      release: !!values.release,
    },
  }
}
export async function run(argv: string[], io: IO, core: ProjectCore) {
  const json = argv.includes("--json")
  let command = argv.find((arg) => !arg.startsWith("-")) ?? "help"
  try {
    const options = args(argv)
    command = options.command
    return output(io, json, command, await execute(options, core))
  } catch (error) {
    if (error instanceof CliError)
      return output(io, json, command, error, error.status, error.issues)
    if (error instanceof ProjectError)
      return output(io, json, command, { data: {} }, 1, error.issues)
    const code = (error as NodeJS.ErrnoException).code
    const invalid = code?.startsWith("ERR_PARSE_ARGS")
    return output(io, json, command, { data: {} }, invalid ? 2 : 3, [
      {
        code: invalid ? "invalid_arguments" : (code ?? "io_error"),
        path: invalid ? "command" : "project",
      },
    ])
  }
}
