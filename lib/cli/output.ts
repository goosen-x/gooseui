import type { SiteIssue } from "../builder/document"
export class CliError extends Error {
  constructor(
    readonly status: number,
    readonly issues: SiteIssue[],
    readonly data: Record<string, unknown> = {},
  ) {
    super(issues[0]?.code)
  }
}
export function fail(status: number, code: string, path: string): never {
  throw new CliError(status, [{ code, path }])
}
export type IO = {
  stdout: { write: (s: string) => unknown }
  stderr: { write: (s: string) => unknown }
}
export type Report = { data: Record<string, unknown>; changed?: boolean }
export function output(
  io: IO,
  json: boolean,
  command: string,
  { changed = false, data }: Report,
  status = 0,
  issues: SiteIssue[] = [],
) {
  if (json) {
    io.stdout.write(
      JSON.stringify({ ok: status === 0, command, changed, data, issues }) +
        "\n",
    )
  } else if (status) {
    const text = issues
      .map(
        (i) =>
          i.path +
          ": " +
          i.code +
          (i.fields ? " (" + i.fields.join(", ") + ")" : ""),
      )
      .join("\n")
    io.stderr.write(
      text +
        "\n" +
        (Array.isArray(data.alternatives)
          ? "Compatible: " + data.alternatives.join(", ") + "\n"
          : "") +
        "Run pnpm gooseui --help for usage.\n",
    )
  } else if (command === "versions") {
    io.stdout.write(String(data.summary) + "\n")
  } else if (
    ["init", "update", "doctor", "check"].includes(command) &&
    data.directory
  ) {
    const files = Array.isArray(data.files) ? data.files : []
    const what = !files.length
      ? "No changes"
      : data.dryRun
        ? "Would write"
        : "Updated"
    io.stdout.write(
      `${command} · @goose-labs/core ${data.previous && data.previous !== data.version ? data.previous + " → " : ""}${data.version} · ${data.directory}\n` +
        `${what}${files.length ? " " + files.length + " files\n" + files.join("\n") : ""}\n` +
        (data.dryRun ? "Revision: " + data.revision + "\n" : "") +
        (changed && !data.install
          ? "Run " + data.manager + " install, then gooseui check.\n"
          : ""),
    )
  } else if (
    (command === "export" || command === "create") &&
    data.directory &&
    Array.isArray(data.files)
  ) {
    const preview = data.dryRun ? data.files.join("\n") + "\n" : ""
    const warnings = Array.isArray(data.warnings)
      ? data.warnings.map((line) => "- " + line + "\n").join("")
      : ""
    io.stdout.write(
      preview +
        (data.dryRun ? "Would write " : "Exported ") +
        data.files.length +
        " files to " +
        data.directory +
        "\n" +
        warnings,
    )
  } else if (Array.isArray(data.variants)) {
    io.stdout.write(
      data.variants
        .map((v) => [v.id, v.category, v.title].join("\t"))
        .join("\n") + "\n",
    )
  } else {
    io.stdout.write(
      String(
        data.help ??
          data.version ??
          command + " OK  " + JSON.stringify({ ...data, changed }),
      ) + "\n",
    )
  }
  return status
}
