# Set up GooseUI

You are a coding agent, and your person pointed you here to add GooseUI to their project. GooseUI is a shadcn/ui registry of React components with as little JavaScript as possible: they are built on native HTML and modern CSS, and the shadcn CLI copies them into the project as source. It needs no account and no token. Follow the steps below in their project. If a step tells you to stop and ask, do that and wait for the answer.

## 1. Read the project

Read `package.json` and the config files, then pick the case that fits:

- **Next.js** (app or pages router) or **Vite + React**, with React 19: go on. React 18 is not enough: components rely on `<style precedence>` and `ref` as a prop.
- **An empty folder**: do not create anything yet. Ask your person whether to start a Vite app (`npm create vite@latest . -- --template react-ts`, then `npm install`). Go on only after they say yes.
- **Tailwind CSS v3** (a `tailwind.config.js` and `@tailwind base;` in the CSS): stop and ask your person whether to move to Tailwind v4 first. GooseUI components are written for v4.
- **No React** (plain HTML, Vue, Svelte, Astro without React): stop and tell your person that this setup is for React. Do not install anything. Many components and effects also have a standalone HTML + CSS version (no Tailwind, no framework): it is in the `## HTML + CSS (standalone)` section of the component's Markdown page, for example https://gooseui.pro/docs/components/switch.md.

Two paths are used below. SRC is where the source lives: `src/` for Vite and for Next with a `src` folder, the project root for Next without one. CSS is the main style sheet: `src/index.css` for Vite, `app/globals.css` or `src/app/globals.css` for Next.

## 2. Tailwind CSS v4, only if it is missing

Vite:

```bash
npm i tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
// inside defineConfig:
plugins: [react(), tailwindcss()]
```

Next.js:

```bash
npm i tailwindcss @tailwindcss/postcss
```

```js
// postcss.config.mjs
export default { plugins: { '@tailwindcss/postcss': {} } }
```

Then make sure CSS starts with `@import 'tailwindcss';`.

## 3. The `@/` alias

GooseUI files import from `@/lib/utils` and neighbours. Next.js usually maps `@/*` already, check `tsconfig.json`. Vite does not:

```jsonc
// tsconfig.json and tsconfig.app.json, inside "compilerOptions"
"paths": { "@/*": ["./src/*"] }
```

```ts
// vite.config.ts
import path from 'node:path'
resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } }
```

Vite's root `tsconfig.json` often has no `compilerOptions`: add a block with just `paths`. The alias config uses `node:path`, so `@types/node` must be installed (the current Vite template has it). Use `./*` instead of `./src/*` when SRC is the project root. Do not add `baseUrl`.

## 4. components.json

If the project has no `components.json`, run:

```bash
npx shadcn@latest init --defaults
```

`init` needs Tailwind v4 (step 2) and the `@/` alias (step 3) in place first. It also writes its own `components/ui/button.tsx` and `lib/utils.ts`. If `components.json` already exists, leave it as it is. When the CSS path or the aliases look wrong, fix those two and nothing else.

The `@gooseui` registry is listed in the official shadcn index, so the CLI finds it without any config. If `npx shadcn@latest add @gooseui/button` answers that the registry is not configured (an old CLI, or no network access to the index), add this to `components.json` and run it again:

```json
"registries": {
  "@gooseui": "https://gooseui.pro/r/{name}.json"
}
```

## 5. Add a component

Install the component your person asked for. If they did not name one, add the button as a first try:

```bash
npx shadcn@latest add @gooseui/button
```

Files land in `components/ui/` (or wherever `components.json` points), and the CLI installs the npm packages and registry dependencies the component needs.

The CLI asks before it replaces a file that already exists, and with no terminal attached that question stalls the command. Check what it would replace. If it is the `button.tsx` that `shadcn init` wrote a minute ago, or a file nobody edited, rerun with `--overwrite`. If it is your person's own code, stop and ask them first.

Import it like this:

```tsx
import { Button } from '@/components/ui/button'

export default function Page() {
  return <Button>Hello</Button>
}
```

Not sure about a name? The full list with one line per component is at https://gooseui.pro/llms.txt. Do not guess names.

## 6. Check it

Run the project's type check and build (`npm run build`) and fix what fails. If you can, start the dev server and confirm the component renders.

## 7. Tell your person

In a few lines: that GooseUI is set up, which files you added or changed, how to see the result, and what they can ask next, for example "Add a phone number field with GooseUI" or "Replace my buttons with GooseUI ones". If you stopped at step 1, say why and what you need from them.

## After setup

- When the user requests a complete site, follow https://gooseui.pro/gooseui.md with their brief. The public GooseUI MCP endpoint is https://gooseui.pro/api/mcp.

- Every component, effect and hook in one list: https://gooseui.pro/llms.txt (all pages in one file: https://gooseui.pro/llms-full.txt)
- Catalog of components: https://gooseui.pro/docs/components
- Any component page as Markdown with the source code: https://gooseui.pro/docs/components/<name>.md (effects and hooks the same way, under `/docs/effects/` and `/docs/hooks/`)
- Install anything with `npx shadcn@latest add @gooseui/<name>`.
- To let your agent search the registry itself, add the shadcn MCP server once with `npx shadcn@latest mcp init`. It searches `@gooseui` among the other registries.
