import { ProjectError, type SiteDocument } from "../document"

export type ExportScope = "local" | "public"
export type ExportFile = { path: string; content: string | Uint8Array }
export const maxInput = 2 * 1024 * 1024
export const maxExport = 16 * 1024 * 1024
export function rejectExport(code: string, path = "project"): never {
  throw new ProjectError([{ code, path }])
}

// Portable, relative names only. Case-insensitive volumes must produce the same tree.
export function checkFilePath(path: string) {
  if (
    !path ||
    path.length > 240 ||
    path
      .split("/")
      .some(
        (part) =>
          !/^[_a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(part) ||
          part.endsWith(".") ||
          /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(part),
      )
  )
    rejectExport("unsafe_path", "files")
}
export function checkFiles(files: ExportFile[]) {
  const paths = new Set<string>()
  let size = 0
  for (const { path, content } of files) {
    checkFilePath(path)
    const key = path.toLowerCase()
    if (paths.has(key)) rejectExport("duplicate_path", "files")
    paths.add(key)
    size +=
      typeof content === "string"
        ? new TextEncoder().encode(content).length
        : content.length
    if (size > maxExport) rejectExport("too_large", "files")
  }
  for (const path of paths) {
    const parts = path.split("/")
    while (parts.length > 1) {
      parts.pop()
      if (paths.has(parts.join("/"))) rejectExport("duplicate_path", "files")
    }
  }
}

// Only these first-party preset illustrations and credited demo files are distributable.
// A URL in user content is never a path to read on the server.
const pictures: Record<string, string[]> = {
  "blocks/presets/coffee": [
    "cover",
    "machine",
    "beans",
    "cup",
    "latte",
    "cake",
    "filter",
    "room",
  ],
  "blocks/presets/pottery": ["glaze", "hands", "pots", "wheel"],
  "blocks/presets/clinic": ["chair"],
  "blocks/presets/cleaning": ["bedroom", "kitchen", "sofa"],
  "blocks/presets/team": ["anna", "darya", "ilya", "mark"],
  "blocks/presets/app": ["invoice", "invoices", "report"],
  "blocks/presets/houses": [
    "bereg",
    "lug",
    "opushka",
    "ozero",
    "sosny",
    "usadba",
  ],
  "demo/hero-split": ["cabin", "interior"],
}
export const assets = new Set(
  Object.entries(pictures).flatMap(([dir, names]) =>
    names.map(
      (name) =>
        "/" + dir + "/" + name + (dir.endsWith("/houses") ? ".svg" : ".webp"),
    ),
  ),
)

export function exportNotes(doc: SiteDocument) {
  const local = new Set<string>(),
    missing = new Set<string>(),
    external = new Set<string>(),
    pages = new Set<string>()
  let demo = 0,
    connected = 0,
    search = 0
  function visit(value: unknown, key = "") {
    if (value && typeof value === "object") {
      if (key === "delivery") connected++
      for (const [name, item] of Object.entries(value)) visit(item, name)
      return
    }
    if (typeof value !== "string") return
    if (key === "delivery" && value === "demo") demo++
    if (key === "searchAction") search++
    if (
      ![
        "src",
        "href",
        "endpoint",
        "mapEmbed",
        "mapHref",
        "searchAction",
      ].includes(key)
    )
      return
    if (value.startsWith("https://")) {
      external.add(new URL(value).hostname)
      return
    }
    if (!value.startsWith("/")) return
    const path = value.split(/[?#]/, 1)[0]
    if (key === "src") {
      if (assets.has(path)) local.add(path)
      else missing.add(path)
    } else if (path !== "/" && path !== doc.pages[0].path) pages.add(path)
  }
  for (const id of new Set(doc.pages[0].sections.map((s) => s.contentId)))
    visit(doc.content[id])
  return {
    local: [...local].sort(),
    missing: [...missing].sort(),
    external: [...external].sort(),
    pages: [...pages].sort(),
    demo,
    connected,
    search,
  }
}

export function exportWarnings(
  notes: ReturnType<typeof exportNotes>,
  ru: boolean,
) {
  const messages: string[] = []
  if (notes.demo)
    messages.push(
      ru
        ? "Формы в деморежиме только проверяют поля. Подключите обработчик для отправки заявок."
        : "Demo forms only validate fields. Connect an endpoint to receive requests.",
    )
  if (notes.connected)
    messages.push(
      ru
        ? "После запуска сайта формы будут отправлять данные по указанным в проекте адресам."
        : "Forms will submit to the endpoints specified in the project.",
    )
  if (notes.search)
    messages.push(
      ru
        ? "Для поиска нужен работающий обработчик запросов."
        : "Search requires a working endpoint.",
    )
  if (notes.external.length)
    messages.push(
      (ru ? "Внешние ссылки и ресурсы на " : "External links and assets on ") +
        notes.external.join(", "),
    )
  if (notes.missing.length)
    messages.push(
      (ru
        ? "Добавьте свои файлы в public по путям "
        : "Add these files under public ") + notes.missing.join(", "),
    )
  if (notes.pages.length)
    messages.push(
      (ru
        ? "Проверьте ссылки на другие страницы "
        : "Check links to other pages ") + notes.pages.join(", "),
    )
  return messages
}
