---
name: gooseui
description: Design, build and test a responsive React site in one pass with GooseUI. Use for new sites, landing pages, stores, booking flows, portfolios and dashboards when the user requests GooseUI, @gooseui or gooselabs, or the project already uses this registry.
---

# Build a site with GooseUI

Turn the brief into a working page or flow in the current project. Follow the user's language, assets and constraints. For a short brief, infer the audience, primary action and a fitting visual direction. Make reversible design decisions and continue through implementation and testing. Ask only when a missing fact prevents a useful result or the next action requires permission.

## Start from the visitor's task

- Decide what the visitor should understand, see and do in the first viewport. Write the actual headline, action label and key content before arranging sections. Use concrete domain terms. Never invent endorsements, measured outcomes, addresses or customer identities as facts.
- Choose one recognizable visual idea tied to the subject. A pottery shop might use a tightly cropped glaze detail, stamped item numbers and a live finish selector. A transit dashboard might use route colors, aligned departure times and a service interruption that opens in context. Derive a fresh idea for this brief.
- Give the subject or the useful interaction the largest visual area. Vary scale and rhythm as the task changes. Reserve cards for objects that genuinely repeat. Skip decorative badges, interchangeable feature grids, fake browser frames, emoji and sparkle symbols.
- Match the existing brand. For a new brand define type hierarchy, a spacing scale, surface, foreground, accent and focus tokens. Check glyphs in the actual language. Use a single strong accent for priority. Use real project assets or appropriate licensed media, verify every URL and crop. When imagery is unavailable, build a meaningful interactive example or use a deliberate typographic composition.
- Design the narrow layout separately. Keep the primary action reachable, shorten labels where needed, preserve the subject in image crops, and avoid horizontal page scrolling.

## Use the real registry

1. Inspect the existing routes, package manager, React version, Tailwind entry, alias and components.json. Respect existing components and local edits. Check that @/lib/utils exports cn, that aliases resolve in both TypeScript and the bundler, and that shadcn CSS variables are connected to the Tailwind theme. In an empty directory for a new site, scaffold a minimal React 19 + TypeScript project with Tailwind v4 and the shadcn aliases. Prefer the requested framework. Keep a working framework intact.
2. With the gooselabs MCP, call get_site_kit for the closest visitor task when useful. Select only components that advance the brief. Use search_components with short English or Russian keywords for other needs. Use get_component to check exports, required props, labels and client boundaries. File indices start at zero. Follow nextOffset for longer files.
3. Without MCP, read https://gooseui.pro/llms.txt and https://gooseui.pro/r/registry.json. Look up selected files at https://gooseui.pro/r/NAME.json. In a local GooseUI checkout the same artifacts live under public/r. Use only items in the main registry. Component names and props can differ from other shadcn libraries.
4. Use get_install_command with the chosen names and package manager or run the equivalent of `npx shadcn@latest add @gooseui/button`. Install missing items together. If the namespace is missing, merge `"@gooseui": "https://gooseui.pro/r/{name}.json"` into the registries map in components.json. Keep existing aliases. Inspect conflicts before replacing files. In the GooseUI source repo import existing modules directly from @/registry/gooseui instead of installing duplicates.
   If the CLI is unavailable, use the JSON files as a fallback. Resolve registryDependencies recursively, install the declared npm dependencies, map file targets and internal @/registry/gooseui imports to the app's actual ui, hooks and lib aliases, and merge any cssVars. Include client files. Verify imports with the compiler.
5. Compose semantic sections around the selected controls. Use the actual installed exports and paths. Keep static markup server-renderable where supported, move state and callbacks to small interactive components. Style through the project tokens, use rem for CSS lengths and pointer cursors for clickable elements. Prefer native focus and keyboard behavior. Respect reduced motion.

## Complete the main action

Wire navigation, forms, filters, drawers and links to real states or destinations. Build the shortest useful end-to-end path. Localize component labels, validation and dates. Preserve input after errors. Include empty, pending and recovery states where relevant. If a service is unavailable, support a clearly marked local demo or draft with a useful output. Never report that a reservation, payment or message reached a real service without confirmation.

## Inspect and improve before handing over

Run the project's type check and production build or nearest equivalents. With a browser available, inspect the rendered page at phone and desktop widths, including a long localized label. Check the first viewport for a clear focal point, readable contrast and an obvious next action. Check the rest for repeated filler, awkward line breaks, missing media, overflow and clipped focus. Exercise the primary action and one failure or empty state. Test keyboard operation, narrow navigation and the console. Correct issues, then repeat the affected checks.

Return the working URL or entry file, what the visitor can do, verification performed and any demo data or missing live integrations. Do not claim a visual check you did not run.
