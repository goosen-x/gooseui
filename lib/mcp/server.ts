import { readFileSync } from "node:fs"
import { join } from "node:path"
import { McpServer } from "@modelcontextprotocol/server"
import { z } from "zod"
import registry from "../../public/r/registry.json"
import { questions, rules } from "../../skills/gooseui/scripts/screen-rules.mjs"
import { PUBLISHED_BLOCKS } from "../config/blocks-registry"
import { getNavItemBySlug } from "../config/docs-navigation"
import { getInstallPackageName } from "../config/registry"
import { matchInteraction, planSite } from "./site-brief"
import { siteKits } from "./site-kits"
import { readControlAudit, readGooseUISkill, readScreenCheck } from "./skill"

const behaviorPolicy =
  "Start with the unmodified component. Preserve its documented placement, visibility, interaction, keyboard and focus behavior unless the user requests a change. Use variants and theme tokens first. Keep one focus target per action. Avoid styling decorative icons as extra buttons. Check focus outlines clear labels, icons and adjacent content. Compare the rendered page with the reference before and after the action, on desktop and phone. Avoid forcing visibility or scrolling a control into view to make a test pass."

const componentPolicy =
  "Map every interaction including footer links, nested and mobile controls. Pass late additions through interactions again. Search the main registry by behavior before using a generic Button, icon or link. Check the theme, review the local interaction inventory, run the audit and check_screen before handoff. Ask before adding an unavailable control. " +
  behaviorPolicy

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
  const block = PUBLISHED_BLOCKS.find((item) => item.slug === name)
  const docs =
    page && !page.isDraft && !page.isComingSoon
      ? registry.homepage + page.href
      : block &&
        `${registry.homepage}/docs/blocks/${block.category}/${block.slug}`
  const russian = (page ?? block)?.description?.ru?.toLowerCase()
  const keywords = [
    name,
    title,
    description,
    page?.category ?? block?.category,
    (page ?? block)?.description?.en,
    russian,
    ...(page?.keywords ?? []),
  ]
    .join(" ")
    .toLowerCase()
  const aliases = page?.keywords?.map((word) => word.toLowerCase())
  return { name, title, type, description, docs, keywords, russian, aliases }
})
const items = new Map(catalog.map((item) => [item.name, item]))
const describe = (name: string) => ({ name, docs: items.get(name)?.docs })

function result(data: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(data) }] }
}

function failure(text: string) {
  return { isError: true, content: [{ type: "text" as const, text }] }
}

const packageManagerSchema = z
  .enum(["npm", "pnpm", "yarn", "bun"])
  .default("npm")

function install(names: readonly string[], manager: keyof typeof runners) {
  const packages = [...new Set(names)].map(getInstallPackageName)
  return `${runners[manager]} shadcn@latest add ${packages.join(" ")}`
}

export function createGooseUIServer() {
  const server = new McpServer(
    { name: "gooselabs", version: "1.4.0" },
    {
      instructions:
        "For full GooseUI sites, pass the feature brief without private data to get_site_kit. Use search_components and get_component for each control. The build_site prompt provides the complete workflow. " +
        componentPolicy,
    },
  )

  server.registerPrompt(
    "build_site",
    {
      title: "Build a website with GooseUI",
      description:
        "Design, implement and verify a responsive website from one brief.",
      argsSchema: z.object({ brief: z.string().trim().min(1).max(8000) }),
    },
    ({ brief }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: readGooseUISkill().replace(/^---[\s\S]*?\n---\n/, ""),
          },
        },
        { role: "user", content: { type: "text", text: brief } },
      ],
    }),
  )

  server.registerTool(
    "get_site_kit",
    {
      description:
        "Pass a Russian or English feature brief, a task, or both. The task sets the primary guide. The brief adds matching controls. Send interactions for each new action including additions after the initial brief. Inspect unmatched actions with search_components. Request includeAudit to obtain the local checker. Never send source files or private data.",
      inputSchema: z.object({
        task: z
          .enum(Object.keys(siteKits) as (keyof typeof siteKits)[])
          .optional(),
        brief: z.string().trim().min(1).max(8000).optional(),
        interactions: z
          .array(z.string().trim().min(1).max(180))
          .max(80)
          .optional(),
        includeAudit: z.boolean().optional(),
        packageManager: packageManagerSchema,
      }),
      annotations,
    },
    ({ task, brief, packageManager, interactions = [], includeAudit }) => {
      if (!task && !brief) return failure("Provide a task or feature brief.")
      const plan = planSite(task, brief)
      const published = (name: string) => items.has(name)
      const review = interactions.map((action) => {
        const exact = action.toLowerCase().replace(/^@gooseui\//, "")
        const matches = published(exact)
          ? [exact]
          : matchInteraction(action).filter(published)
        return {
          action,
          candidates: matches.map(describe),
          next: matches.length ? "get_component" : "search_components",
        }
      })
      const names = plan.names.filter(published)
      return result({
        task: plan.task,
        ...plan.guide,
        componentPolicy,
        review,
        theme: {
          radius: "0.625rem",
          scrollToTop:
            "Preserve the fixed bottom-right position and scroll threshold of page-level ScrollToTop variants. Keep them outside the footer. Check visibility and position mid-page and at the bottom without scrolling the button into view.",
          closeButton:
            "Keep icon-only close buttons circular with equal width and height and rounded-full or 50% radius. Check hover and keyboard focus. Preserve text action sizing.",
          controlRow:
            "Set --control-height and --radius once on the parent for segmented OptionPicker, horizontal default Tabs and medium Select (defaults 2.25rem and 0.625rem). Match text size and line height. Compare rendered bounds, radii and alignment on desktop and phone after interaction and reload.",
          tailwind:
            "@theme inline { --radius-sm: calc(var(--radius) - 0.25rem); --radius-md: calc(var(--radius) - 0.125rem); --radius-lg: var(--radius); --radius-xl: calc(var(--radius) + 0.25rem); }",
          nested:
            "Use max(0rem, outer radius - border width - padding) per axis. Measure actual insets in the rendered theme.",
        },
        audit: {
          command:
            "node check-controls.mjs --theme app/globals.css --exclude components/ui --review gooseui-controls.json app components",
          instructions:
            "First use --inventory instead of --review <file>. Review every action and prop override against the registry locally. Keep a test of the actual behavior. Resolve all findings before saving the verified inventory for the build. Repeat after any change. Never upload the inventory.",
          ...(includeAudit ? { source: readControlAudit() } : {}),
        },
        components: names.map(describe),
        suggestions: plan.suggestions.filter(published).map(describe),
        command: names.length ? install(names, packageManager) : null,
      })
    },
  )

  server.registerTool(
    "check_screen",
    {
      description:
        "Get the local checker for finished screens. It opens them in Chrome at phone and desktop width and lists what people stumble over: cut tables, raw errors, old data that looks fresh, meaning carried by colour alone, icons without words. Pass finding ids from its JSON report to get the components that fix them. Never send screens or reports, they stay on the computer.",
      inputSchema: z.object({
        findings: z.array(z.string().max(40)).max(60).optional(),
        language: z.enum(["en", "ru"]).default("en"),
        includeSource: z.boolean().optional(),
        packageManager: packageManagerSchema,
      }),
      annotations,
    },
    ({ findings = [], language, includeSource, packageManager }) => {
      const known = Object.keys(rules) as (keyof typeof rules)[]
      const ids = known.filter(
        (id) => !findings.length || findings.includes(id),
      )
      const unknown = findings.filter((id) => !ids.some((one) => one === id))
      if (unknown.length)
        return failure(
          `Unknown findings: ${unknown.join(", ")}. Use ids from the JSON report: ${known.join(", ")}.`,
        )
      const names = [...new Set(ids.flatMap((id): string[] => rules[id].use))]
      return result({
        download: `${registry.homepage}/gooseui-screen.mjs`,
        ...(includeSource ? { source: readScreenCheck() } : {}),
        command: `node check-screen.mjs http://localhost:3000/ http://localhost:3000/orders --lang ${language} --json screens.json --html screens.html`,
        instructions:
          "Save the source as check-screen.mjs, inspect it and run it on every screen of the running project, the first screen first. It needs Node 22 and an installed Chrome. Fix important findings before handoff and run it again. Look at the screenshots in the HTML report and answer the questions yourself, a program cannot. Show the owner what is left in plain words.",
        findings: ids.map((id) => {
          const [title, why, fix] = rules[id][language]
          return {
            id,
            title,
            why,
            fix,
            components: rules[id].use.map(describe),
          }
        }),
        install:
          findings.length && names.length
            ? install(names, packageManager)
            : null,
        questions: questions[language],
      })
    },
  )

  server.registerTool(
    "search_components",
    {
      description:
        "Search the GooseUI registry by English or Russian keywords. Omit query to list components, effects, hooks and blocks. Use returned names for the other tools.",
      inputSchema: z.object({
        query: z.string().trim().max(200).default(""),
        offset: z.int().nonnegative().default(0),
        limit: z.int().min(1).max(50).default(10),
      }),
      annotations,
    },
    ({ query, offset, limit }) => {
      const phrase = query.toLowerCase().replace(/^@gooseui\//, "")
      // Russian endings differ: “лимиты” must find “лимит”.
      const words = phrase
        .split(/\s+/)
        .map((word) =>
          /^[а-яё]{5,}$/.test(word)
            ? word.slice(0, word.length > 6 ? -2 : -1)
            : word,
        )
      const matches = catalog.filter((item) =>
        words.every((word) => item.keywords.includes(word)),
      )
      const rank = (item: (typeof catalog)[number]) => {
        if (item.name === phrase || item.title.toLowerCase() === phrase)
          return 0
        if (item.aliases?.includes(phrase)) return 1
        if (item.name.startsWith(phrase) || item.russian?.startsWith(phrase))
          return 2
        return 3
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
          .map(({ keywords, russian, aliases, ...item }) => item),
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
      const path = join(process.cwd(), "public/r", item.name + ".json")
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
        behaviorPolicy,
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
        packageManager: packageManagerSchema,
      }),
      annotations,
    },
    ({ names, packageManager }) => {
      const unknown = names.filter((name) => !items.has(name))
      if (unknown.length)
        return failure(`Unknown GooseUI items: ${unknown.join(", ")}`)
      return result({ command: install(names, packageManager) })
    },
  )

  return server
}
