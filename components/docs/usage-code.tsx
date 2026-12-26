import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { cache } from "react"
import { LABS_ENABLED } from "@/lib/config/features"
import drafts from "@/registry.drafts.json"
import registry from "@/registry.json"
import type { ModuleDraft } from "./html-snippet"
import { HTML_SNIPPETS } from "./html-snippets.generated"
import { CodeInstallView, UsageCodeView } from "./usage-code.client"

/*
 * Серверная обёртка: все HTML-сниппеты (сотни КБ) читаются здесь, на сервере, а клиентскому
 * компоненту уходит только сниппет этой страницы. Импортировать HTML_SNIPPETS из клиентского
 * кода нельзя: тогда весь файл попадёт в бандл каждой страницы документации.
 */

type DraftFile = ModuleDraft["files"][number]

/** A registry file entry as stored in public/r(-drafts)/<name>.json. */
type RawRegistryFile = {
  path?: unknown
  target?: unknown
  content?: unknown
}

const nonEmpty = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== ""

/*
 * Registry items may omit `target` (e.g. registry:lib entries that only carry `path`).
 * The client keys and titles tabs by `target`, so fall back to `path` and drop entries
 * that have neither a name nor string content.
 */
function normalizeFiles(files: unknown): DraftFile[] {
  if (!Array.isArray(files)) return []
  return files.flatMap((file: RawRegistryFile | null): DraftFile[] => {
    if (!file || typeof file !== "object") return []
    const target = nonEmpty(file.target)
      ? file.target
      : nonEmpty(file.path)
        ? file.path
        : undefined
    if (!target || typeof file.content !== "string") return []
    return [{ target, content: file.content }]
  })
}

const publishedNames = new Set(registry.items.map((item) => item.name))
const draftNames = new Set(drafts.items.map((item) => item.name))

/**
 * The registry item and its CodePen payload, as scripts/build-css-pens.mjs and the
 * shadcn build write them: public/r for published items, public/r-drafts for drafts.
 */
function readModule(name: string, dir: "r" | "r-drafts") {
  const path = join(process.cwd(), "public", dir, name)
  if (!existsSync(path + ".pen.json") || !existsSync(path + ".json")) return
  const pen = JSON.parse(readFileSync(path + ".pen.json", "utf8"))
  const { files } = JSON.parse(readFileSync(path + ".json", "utf8")) as {
    files?: unknown
  }
  return { ...pen, files: normalizeFiles(files) } as ModuleDraft
}

/*
 * React + CSS Modules of the page component, only the selected one goes to the client.
 * - Published (<slug>-css in registry.json): public/r, in every environment, so the
 *   production build renders the same tab, preview and CodePen as the drafts had.
 * - Draft (<slug>-css in registry.drafts.json): public/r-drafts, in pnpm dev and on preview.
 * A published module without a CodePen example (Switch) keeps its older form from
 * html-snippets.generated.ts (snippet.module).
 */
const cssModule = cache((slug: string): ModuleDraft | undefined => {
  const name = slug + "-css"
  if (publishedNames.has(name)) {
    const published = readModule(name, "r")
    if (published) return { ...published, published: true }
    if (process.env.NODE_ENV === "production" && !HTML_SNIPPETS[slug]?.module)
      throw new Error(
        `${name}: public/r/${name}.pen.json is missing. Run pnpm registry:build before next build.`,
      )
    return
  }
  if (!LABS_ENABLED || !draftNames.has(name)) return
  return readModule(name, "r-drafts")
})

/** «Установка» с переключателями React / HTML и, для React, Tailwind / CSS Modules. */
export function CodeInstall({ slug }: { slug: string }) {
  return (
    <CodeInstallView
      slug={slug}
      snippet={HTML_SNIPPETS[slug]}
      draft={cssModule(slug)}
    />
  )
}

/** «Использование»: React-пример или HTML-версия под выбор из «Установки». */
export function UsageCode({ slug, react }: { slug: string; react: string }) {
  return (
    <UsageCodeView
      slug={slug}
      react={react}
      snippet={HTML_SNIPPETS[slug]}
      draft={cssModule(slug)}
    />
  )
}
