import { readFileSync } from "node:fs"
import { join } from "node:path"
import { McpServer } from "@modelcontextprotocol/server"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { z } from "zod"
import { getNavItemBySlug } from "../lib/config/docs-navigation"
import { getInstallPackageName } from "../lib/config/registry"
import registry from "../public/r/registry.json"

const slug = z.string().regex(/^[a-z0-9][a-z0-9-]*$/)
const annotations = { readOnlyHint: true, openWorldHint: false }
const runners = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

const catalog = registry.items.map(({ name, title, type, description }) => {
  const page = getNavItemBySlug(name)
  const docs =
    page && !page.isDraft && !page.isComingSoon
      ? registry.homepage + page.href
      : undefined
  const russian = page?.description?.ru?.toLowerCase()
  const keywords = [
    name,
    title,
    description,
    page?.category,
    page?.description?.en,
    russian,
    ...(page?.keywords ?? []),
  ]
    .join(" ")
    .toLowerCase()
  return { name, title, type, description, docs, keywords, russian }
})
const items = new Map(catalog.map((item) => [item.name, item]))

function result(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }] }
}

function failure(text: string) {
  return { isError: true, content: [{ type: "text" as const, text }] }
}

serveStdio(() => {
  const server = new McpServer({ name: "gooselabs", version: "1.0.0" })

  server.registerTool(
    "search_components",
    {
      description:
        "Search the local GooseUI registry by English or Russian keywords. Omit query to list components, effects, hooks and blocks. Use returned names for the other tools.",
      inputSchema: z.object({
        query: z.string().trim().max(200).default(""),
        offset: z.int().nonnegative().default(0),
        limit: z.int().min(1).max(50).default(10),
      }),
      annotations,
    },
    ({ query, offset, limit }) => {
      const phrase = query.toLowerCase().replace(/^@gooseui\//, "")
      const words = phrase.split(/\s+/)
      const matches = catalog.filter((item) =>
        words.every((word) => item.keywords.includes(word)),
      )
      const rank = (item: (typeof catalog)[number]) => {
        if (item.name === phrase || item.title.toLowerCase() === phrase)
          return 0
        if (item.name.startsWith(phrase) || item.russian?.startsWith(phrase))
          return 1
        return 2
      }
      matches.sort(
        (a, b) =>
          rank(a) - rank(b) ||
          (phrase ? a.name.length - b.name.length : 0) ||
          a.name.localeCompare(b.name),
      )
      return result({
        total: matches.length,
        items: matches
          .slice(offset, offset + limit)
          .map(({ keywords, russian, ...item }) => item),
      })
    },
  )

  server.registerTool(
    "get_component",
    {
      description:
        "Read a GooseUI item's dependencies, file list and source. Returns one file at a time. Use fileIndex to select another file and nextOffset to continue long source.",
      inputSchema: z.object({
        name: slug,
        fileIndex: z.int().nonnegative().default(0),
        offset: z.int().nonnegative().default(0),
      }),
      annotations,
    },
    ({ name, fileIndex, offset }) => {
      const item = items.get(name)
      if (!item)
        return failure(
          "Unknown GooseUI item. Use search_components to find its name.",
        )
      // Only read registry artifacts. File paths in the artifact are display metadata.
      const path = join(__dirname, "../public/r", item.name + ".json")
      let entry: {
        files: { path: string; content: string; target?: string }[]
        dependencies?: string[]
        registryDependencies?: string[]
        cssVars?: unknown
      }
      try {
        entry = JSON.parse(readFileSync(path, "utf8"))
      } catch {
        return failure(
          "Cannot read the local registry item. Rebuild GooseUI with pnpm registry:build.",
        )
      }
      const file = entry.files[fileIndex]
      if (!file)
        return failure(
          `Choose a fileIndex from 0 to ${entry.files.length - 1}.`,
        )
      if (offset > file.content.length)
        return failure("Offset exceeds the file length.")
      const end = offset + 12000
      return result({
        name,
        docs: item.docs,
        dependencies: entry.dependencies ?? [],
        registryDependencies: entry.registryDependencies ?? [],
        cssVars: entry.cssVars,
        files: entry.files.map((f) => ({
          path: f.path,
          target: f.target,
          length: f.content.length,
        })),
        fileIndex,
        offset,
        source: file.content.slice(offset, end),
        nextOffset: end < file.content.length ? end : null,
      })
    },
  )

  server.registerTool(
    "get_install_command",
    {
      description:
        "Generate a shadcn CLI install command for one or more GooseUI registry items. Does not execute it.",
      inputSchema: z.object({
        names: z.array(slug).min(1).max(20),
        packageManager: z.enum(["npm", "pnpm", "yarn", "bun"]).default("npm"),
      }),
      annotations,
    },
    ({ names, packageManager }) => {
      const unknown = names.filter((name) => !items.has(name))
      if (unknown.length)
        return failure(`Unknown GooseUI items: ${unknown.join(", ")}`)
      const packages = [...new Set(names)].map(getInstallPackageName)
      return result({
        command: `${runners[packageManager]} shadcn@latest add ${packages.join(" ")}`,
      })
    },
  )

  return server
})
