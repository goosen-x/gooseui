import { stat } from "node:fs/promises"
import { resolve } from "node:path"
import { parseArgs } from "node:util"
import { version } from "../../scripts/cli/version.json"
import type { Company } from "../builder/company"
import type { ProjectCore } from "../builder/core"
import { ProjectError } from "../builder/document"
import { maxInput } from "../builder/export/manifest"
import { changeProject, commitChange } from "./change"
import { create } from "./create"
import { CliError, fail, type IO, output, type Report } from "./output"
import { checkPath, parseJson, readText } from "./project-file"

const help = `GooseUI local project CLI
  create <directory> --app [--install] [--dry-run]  Next.js site with Core
  init [directory] [--install] [--dry-run]           Connect an existing Next.js site
  update [directory] [--install] [--dry-run]         Migrate or upgrade the pinned npm dependency
  versions [directory] [--all] [--offline]         Compare declared, locked, installed and latest versions
  doctor [directory]                               Check the installation
  check --site <directory>                          Run the site UI tests
  add <component> [--site <directory>] [--dry-run]  Install from @gooseui
  create <directory> [--preset local-business] [--locale ru|en] [--dry-run]
  list [--category headers]
  check [--project gooseui.project.json] [--release]
  export --out <directory> [--project gooseui.project.json] [--dry-run]
  add <variant> --id <section> [--before <section>] [--content <file>]
  replace <section> <variant>
  auto [--id <section>] [--width 1280]
  company --content <fields.json>
  update defaults to the Core tested with this CLI. --to x.y.z selects an exact version.
  Use --breaking to allow a new major or pre-1.0 minor.
  Use --dry-run for previews. init, update and document edits support --if-revision <hash>.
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
      all: flag,
      offline: flag,
      to: value,
      breaking: flag,
      site: value,
      app: flag,
      install: flag,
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
    init: ["dry-run", "if-revision", "install"],
    update: ["dry-run", "if-revision", "install", "to", "breaking"],
    versions: ["all", "offline"],
    doctor: [],
    help: ["help"],
    version: ["version"],
    list: ["category"],
    auto: ["if-revision", "project", "dry-run", "id", "width"],
    company: ["if-revision", "project", "dry-run", "content"],
    add: [
      "site",
      "if-revision",
      "project",
      "dry-run",
      "id",
      "before",
      "content",
    ],
    replace: ["if-revision", "project", "dry-run"],
    create: ["app", "install", "preset", "locale", "dry-run"],
    check: ["project", "release", "site"],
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
    (["init", "doctor", "update", "versions"].includes(command)
      ? params.length > 1
      : params.length !==
        (command === "replace"
          ? 2
          : command === "create" || command === "add"
            ? 1
            : 0)) ||
    (command === "company" && !values.content) ||
    (command === "auto" &&
      values.width !== undefined &&
      (!Number.isSafeInteger(Number(values.width)) ||
        Number(values.width) < 1)) ||
    (command === "create" && values.install && !values.app) ||
    (command === "add" &&
      !values.id &&
      (values.project ||
        values.before ||
        values.content ||
        values["if-revision"])) ||
    (values.site && (values.id || values.project || values.release)) ||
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
  if (command === "versions")
    return (await import("./versions")).versions(
      resolve(params[0] ?? "."),
      values,
    )
  if (command === "version") return { data: { version } }
  if (
    command === "check" &&
    !values.site &&
    !values.project &&
    !values.release
  ) {
    const file = resolve("package.json")
    await checkPath(file)
    const { existsSync } = await import("node:fs")
    if (
      existsSync(file) &&
      (parseJson(await readText(file)) as { gooseui?: unknown })?.gooseui
    )
      values.site = "."
  }
  if (
    ["init", "doctor", "update"].includes(command) ||
    (command === "check" && values.site)
  ) {
    const { site } = await import("./site")
    return site(command, values.site ?? params[0] ?? ".", values)
  }
  if (command === "add" && !values.id) {
    const { addComponent } = await import("./site")
    return addComponent(resolve(values.site ?? "."), params[0], values)
  }
  if (command === "list") {
    const category = values.category === "headers" ? "header" : values.category
    const variants = core
      .listVariants()
      .filter((v) => !category || v.category === category)
    if (!variants.length) fail(2, "unknown_category", "category")
    return { data: { variants } }
  }
  if (command === "create" && values.app) {
    const locale = values.locale ?? "ru"
    if (locale !== "ru" && locale !== "en") fail(2, "invalid_locale", "locale")
    const doc = core.createProject(values.preset ?? "local-business", locale)
    const { buildExport } = await import("../builder/export/generate.server")
    const { writeExport } = await import("./export")
    const { checkEmpty } = await import("./project-file")
    const directory = resolve(params[0])
    await checkPath(resolve(directory, "package.json"))
    await checkEmpty(directory)
    const files = buildExport(doc, "local")
    const dryRun = !!values["dry-run"]
    if (!dryRun) {
      await writeExport(directory, files)
      if (values.install)
        (await import("./site")).install(directory, values.json)
    }
    return {
      changed: !dryRun,
      data: { directory, dryRun, files: files.map((f) => f.path) },
    }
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
