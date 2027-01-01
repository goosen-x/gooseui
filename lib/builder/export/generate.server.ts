import { strToU8, zipSync } from "fflate"
import { version } from "../../../package.json"
import { createCore, localCatalog } from "../core"
import { type SiteDocument, serializeProject } from "../document"
import {
  checkFiles,
  type ExportFile,
  type ExportScope,
  exportNotes,
  maxExport,
  maxInput,
  rejectExport,
} from "./manifest"
import { coreBundle, cssImport, registryConfig } from "./site-core"
import { sourceBytes, sources } from "./sources"
import { json, templates } from "./templates"

const core = createCore(localCatalog)
const manifestPath = "gooseui.manifest.json"
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

export function buildExport(
  input: SiteDocument,
  scope: ExportScope,
): ExportFile[] {
  // No complete preset has been released to the public catalog yet.
  if (scope !== "local") rejectExport("unavailable_variant", "scope")
  if (Buffer.byteLength(JSON.stringify(input) ?? "") > maxInput)
    rejectExport("too_large")
  const doc = core.parseProject(input)
  const { sections, path } = doc.pages[0]
  if (path !== "/" && !/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+$/.test(path))
    rejectExport("unsupported_path", "pages.0.path")
  const references = new Set(sections.map((s) => s.contentId))
  if (Object.keys(doc.content).some((id) => !references.has(id)))
    rejectExport("unused_content", "content")
  const notes = exportNotes(doc)
  for (const name of [...notes.missing, ...notes.local]) {
    if (
      name.includes("%") ||
      name.includes("\\") ||
      name.split("/").some((s) => s === ".." || s === ".")
    )
      rejectExport("unsafe_path", "src")
  }
  const variants = new Set(sections.map((s) => s.variant))
  const { files, packages } = sources(variants)
  const bundle = coreBundle()
  files.push(
    ...bundle.files,
    registryConfig("app/globals.css"),
    ...templates(packages, doc.locale === "ru", bundle),
    {
      path: "gooseui.project.json",
      content: serializeProject(doc),
    },
  )
  // Scan only trusted TSX. User text in the project JSON must not generate CSS.
  const css = sourceBytes("app/globals.css").toString("utf8")
  const tokens = css.indexOf("@custom-variant dark")
  if (tokens < 0) rejectExport("invalid_template", "app/globals.css")
  const globals = [
    '@import "tailwindcss" source(none);',
    '@import "tw-animate-css";',
    '@import "./fonts.css";',
    cssImport,
    '@source "./*.tsx";',
    '@source "../components";',
    '@source "../registry";',
    '@source "../lib";',
    "",
    css.slice(tokens),
  ].join("\n")
  files.push({ path: "app/globals.css", content: globals })
  const fonts = sourceBytes("app/fonts.css").toString("utf8")
  files.push({ path: "app/fonts.css", content: fonts })
  const assets = new Set(["LICENSE", "public/fonts/OFL.txt"])
  for (const [, url] of fonts.matchAll(/url\("(\/fonts\/[\w-]+\.woff2)"\)/g))
    assets.add("public" + url)
  for (const image of notes.local) {
    assets.add("public" + image)
    const dir = image.slice(0, image.lastIndexOf("/"))
    if (/^\/blocks\/presets\/(coffee|clinic|pottery|cleaning|team)$/.test(dir))
      assets.add("public" + dir + "/CREDITS.md")
  }
  for (const item of assets)
    files.push({ path: item, content: sourceBytes(item) })
  const manifest = {
    generator: "gooseui",
    version,
    schemaVersion: doc.schemaVersion,
    variants: [...variants].sort().map((id) => ({
      id,
      version: sections.find((s) => s.variant === id)!.version,
    })),
    resources: notes,
    files: files.map((f) => f.path).sort(),
  }
  files.push({ path: manifestPath, content: json(manifest) })
  files.sort((a, b) => compare(a.path, b.path))
  checkFiles(files)
  return files
}
export function verifyExport(files: ExportFile[]) {
  checkFiles(files)
  const manifest = files.find((f) => f.path === manifestPath)
  if (!manifest || typeof manifest.content !== "string")
    rejectExport("missing_dependency", "manifest")
  const paths = files
    .filter((f) => f !== manifest)
    .map((f) => f.path)
    .sort()
  if (
    JSON.stringify(JSON.parse(manifest.content).files) !== JSON.stringify(paths)
  )
    rejectExport("missing_dependency", "files")
}
export function buildZip(files: ExportFile[]) {
  verifyExport(files)
  const entries = Object.fromEntries(
    files.map(({ path, content }) => [
      path,
      typeof content === "string" ? strToU8(content) : content,
    ]),
  )
  const zip = zipSync(entries, { level: 6, mtime: new Date(2000, 0, 1) })
  if (zip.length > maxExport) rejectExport("too_large", "archive")
  return zip
}
