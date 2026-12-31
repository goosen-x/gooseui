import { dependencies, devDependencies } from "../../../package.json"
import { type ExportFile, rejectExport } from "./manifest"

export const json = (data: unknown) => JSON.stringify(data, null, 2) + "\n"
export function projectPackage(names: Set<string>) {
  const allowed: Record<string, string> = {
    ...dependencies,
    "class-variance-authority": devDependencies["class-variance-authority"],
    "libphonenumber-js": devDependencies["libphonenumber-js"],
  }
  const deps = Object.fromEntries(
    [...names].sort().map((name) => {
      if (!Object.hasOwn(allowed, name))
        rejectExport("missing_dependency", name)
      return [name, allowed[name]]
    }),
  )
  return {
    name: "my-site",
    version: "0.1.0",
    private: true,
    scripts: {
      dev: "next dev",
      build: "next build",
      start: "next start",
      typecheck: "tsc --noEmit",
    },
    dependencies: deps,
    devDependencies: Object.fromEntries(
      (
        [
          "@tailwindcss/postcss",
          "@types/node",
          "@types/react",
          "@types/react-dom",
          "tailwindcss",
          "typescript",
        ] as const
      ).map((name) => [name, devDependencies[name]]),
    ),
  }
}

const page = `import { SiteRenderer } from "@/components/builder/site-renderer"
import { parseProject } from "@/lib/builder/validate"
import data from "@/gooseui.project.json"

const project = parseProject(data)
const { title, description, path } = project.pages[0]
export const metadata = { title, description }

export default function Page() {
  return <SiteRenderer document={project} path={path} />
}
`

const layout = `import type { ReactNode } from "react"
import { ThemeProvider } from "next-themes"
import data from "@/gooseui.project.json"
import "./globals.css"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={data.locale} suppressHydrationWarning className="overflow-x-clip">
      <body className="min-h-screen overflow-x-clip bg-background font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
`

const tsconfig = {
  compilerOptions: {
    target: "ES2022",
    lib: ["dom", "dom.iterable", "esnext"],
    allowJs: true,
    skipLibCheck: true,
    strict: true,
    noEmit: true,
    esModuleInterop: true,
    module: "esnext",
    moduleResolution: "bundler",
    resolveJsonModule: true,
    isolatedModules: true,
    jsx: "react-jsx",
    incremental: true,
    plugins: [{ name: "next" }],
    paths: { "@/*": ["./*"] },
  },
  include: [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
  ],
  exclude: ["node_modules"],
}

const config = `import data from "./gooseui.project.json" with { type: "json" }

export default {
  devIndicators: false,
  async rewrites() {
    const { path } = data.pages[0]
    return path === "/" ? [] : [{ source: path, destination: "/" }]
  },
}
`

const commands = ["```sh", "pnpm install", "pnpm dev", "```"].join("\n")
function readme(ru: boolean) {
  return ru
    ? `# Сайт на Next.js

Распакуйте архив в пустую папку. Откройте её в терминале с Node.js 22.21 или новее и pnpm.

${commands}

Откройте http://localhost:3000. Для запуска готовой сборки выполните \`pnpm build\`, затем \`pnpm start\`.

## Как менять сайт

- Тексты, порядок секций, ссылки и тема хранятся в \`gooseui.project.json\`. Этот файл можно снова открыть в GooseUI Builder.
- Страница находится в \`app/page.tsx\`. Вёрстка выбранных блоков лежит в \`registry/gooseui\`, общие стили в \`app/globals.css\`.
- Чтобы сменить набор макетов, повторите экспорт в новую папку. Сохраните собственные правки кода отдельно.
- В \`gooseui.manifest.json\` перечислены версии, файлы, внешние адреса и недостающие ресурсы. Добавьте отсутствующие картинки в \`public\` и проверьте ссылки.
- Формы с \`delivery: "demo"\` не отправляют данные. Для реальных заявок укажите публичный HTTPS-обработчик в \`delivery.endpoint\`, проверьте поиск и согласия. Код страницы и JSON доступны посетителям. Храните секреты на сервере.
`
    : `# Next.js site

Extract the archive into an empty directory. Use Node.js 22.21 or newer and pnpm.

${commands}

Open http://localhost:3000. Run \`pnpm build\` and then \`pnpm start\` for production.

## Editing the site

- Edit content, section order, links and theme in \`gooseui.project.json\`. You can reopen that file in GooseUI Builder.
- The page is in \`app/page.tsx\`, the selected blocks in \`registry/gooseui\` and global styles in \`app/globals.css\`.
- Export to a new folder when changing layouts. Keep any custom code edits separately.
- Review versions, files, external hosts and missing assets in \`gooseui.manifest.json\`. Supply missing images under \`public\` and check links.
- Demo forms only validate input. Set a public HTTPS handler in \`delivery.endpoint\` to receive requests. Check search and consent settings. The JSON and frontend are public. Keep secrets on the server.
`
}

export function templates(packages: Set<string>, ru: boolean): ExportFile[] {
  return [
    { path: "package.json", content: json(projectPackage(packages)) },
    { path: "tsconfig.json", content: json(tsconfig) },
    { path: "next.config.mjs", content: config },
    {
      path: "postcss.config.mjs",
      content: 'export default { plugins: { "@tailwindcss/postcss": {} } }\n',
    },
    { path: "app/page.tsx", content: page },
    { path: "app/layout.tsx", content: layout },
    { path: "README.md", content: readme(ru) },
  ]
}
