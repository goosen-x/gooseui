---
name: gooseui
description: Build, update and verify React sites using GooseUI registry controls throughout. Use for new sites, landing pages, stores, booking flows, portfolios and dashboards when the user requests GooseUI, @gooseui or gooselabs, or the project already uses this registry.
---

# Build a site with GooseUI

Turn the brief into a working page or flow in the current project. Follow the user's language, assets and constraints. For a short brief, infer the audience, primary action and a fitting visual direction. Make reversible design decisions and continue through implementation and testing. Ask only when a missing fact prevents a useful result or the next action requires permission.

## Use GooseUI for every control

Before writing UI, map each interaction to a published GooseUI item. Include mobile navigation, secondary actions, dialogs, form steps, filters, empty and error states. The site kit is a starting list. Search the main registry for every missing item, including controls added during iteration.

- When GooseUI covers the behavior, install or reuse its actual implementation. Never substitute raw controls, lookalikes, another library or a same-named local component. A simple control still counts. A booking flow may need `Select` and `SelectOption`, `Field`, `Dialog` and `Button` alongside `BookingCalendar`. Look up `compare-slider` for before/after and `details-accordion` for FAQs.
- Compose layouts, semantic HTML, navigation links, domain logic and styling freely around those controls. Preserve the registry component's behavior, accessibility and client boundaries. Native elements inside installed GooseUI source are expected.
- If a search misses, try synonyms and inspect the full main index. A missing kit entry or a failed install does not mean the component is absent. Compose existing GooseUI primitives first. If a new control is still necessary, explain the gap and get explicit permission before implementing it. Continue independent work.

## Start from the visitor's task

- Decide what the visitor should understand, see and do in the first viewport. Write the actual headline, action label and key content before arranging sections. Use concrete domain terms. Never invent endorsements, measured outcomes, addresses or customer identities as facts.
- Choose one recognizable visual idea tied to the subject. A pottery shop might use a tightly cropped glaze detail, stamped item numbers and a live finish selector. A transit dashboard might use route colors, aligned departure times and a service interruption that opens in context. Derive a fresh idea for this brief.
- Give the subject or the useful interaction the largest visual area. Vary scale and rhythm as the task changes. Reserve cards for objects that genuinely repeat. Skip decorative badges, interchangeable feature grids, fake browser frames, emoji and sparkle symbols.
- Match the existing brand. For a new brand define type hierarchy, a spacing scale, surface, foreground, accent and focus tokens. Check glyphs in the actual language. Use a single strong accent for priority. Use real project assets or appropriate licensed media, verify every URL and crop. When imagery is unavailable, build a meaningful interactive example or use a deliberate typographic composition.
- Design the narrow layout separately. Keep the primary action reachable, shorten labels where needed, preserve the subject in image crops, and avoid horizontal page scrolling.

## Use the real registry

1. Inspect the existing routes, package manager, React version, Tailwind entry, alias and components.json. Respect existing components and local edits. Check that @/lib/utils exports cn, that aliases resolve in both TypeScript and the bundler, and that shadcn CSS variables are connected to the Tailwind theme. For a new site in an empty directory, default to Next.js App Router, React 19, TypeScript, Tailwind CSS v4, GooseUI, Lucide React and pnpm. Configure shadcn aliases. Follow explicit user choices first. Keep an existing project’s working framework, package manager, icons and tooling.
2. With the gooselabs MCP, call get_site_kit with a sanitized Russian or English brief listing all requested interactions and the project packageManager. Omit private data. Supply task to pin the primary flow if needed. Older servers accept task alone. Review components and suggestions against the interaction list before installing. Include suggestions only for features you will build. Use search_components with short English or Russian keywords for other needs. Use get_component to check exports, required props, labels and client boundaries. File indices start at zero. Follow nextOffset for longer files.
3. Without MCP, read https://gooseui.pro/llms.txt and https://gooseui.pro/r/registry.json. Look up selected files at https://gooseui.pro/r/NAME.json. In a local GooseUI checkout the same artifacts live under public/r. Use only items in the main registry. Component names and props can differ from other shadcn libraries.
4. Use get_install_command with the chosen names and package manager or run the equivalent of `npx shadcn@latest add @gooseui/button`. Install missing items together. If the namespace is missing, merge `"@gooseui": "https://gooseui.pro/r/{name}.json"` into the registries map in components.json. Keep existing aliases. Inspect conflicts before replacing files. In the GooseUI source repo import existing modules directly from @/registry/gooseui instead of installing duplicates.
   If the CLI is unavailable, use the JSON files as a fallback. Resolve registryDependencies recursively, install the declared npm dependencies, map file targets and internal @/registry/gooseui imports to the app's actual ui, hooks and lib aliases, and merge any cssVars. Include client files. Verify imports with the compiler.
5. Compose semantic sections around the selected controls. Use the actual installed exports and paths. Keep static markup server-renderable where supported, move state and callbacks to small interactive components. Style through the project tokens, use rem for CSS lengths and pointer cursors for clickable elements. Prefer native focus and keyboard behavior. Respect reduced motion.

## Complete the main action

Wire navigation, forms, filters, drawers and links to real states or destinations. Build the shortest useful end-to-end path. Localize component labels, validation and dates. Preserve input after errors. Include empty, pending and recovery states where relevant. If a service is unavailable, support a clearly marked local demo or draft with a useful output. Never report that a reservation, payment or message reached a real service without confirmation.

## Inspect and improve before handing over

Audit every new or changed interaction before handoff. From the target project, run `node <skill-dir>/scripts/check-controls.mjs <authored React files...>` with the actual path of this skill and all authored page, component and wrapper files. Exclude installed registry source. The checker uses the project's TypeScript parser and reports direct controls with file locations. Review each finding, replace every duplicate and rerun. If only the web or MCP prompt is available or the checker cannot run, inspect the same files manually for native controls, ARIA widgets and click handlers.

Always trace imported controls and custom wrappers to verified GooseUI sources, including composite interactions the checker cannot identify. Check the rendered result against the interaction list. Fix unresolved substitutions before declaring completion. Disclose any approved exceptions.

Run the project's type check and production build or nearest equivalents. With a browser available, inspect the rendered page at phone and desktop widths, including a long localized label. Check the first viewport for a clear focal point, readable contrast and an obvious next action. Check the rest for repeated filler, awkward line breaks, missing media, overflow and clipped focus. Exercise the primary action and one failure or empty state. Test keyboard operation, narrow navigation and the console. Correct issues, then repeat the affected checks.

Return the working URL or entry file, what the visitor can do, verification performed and any demo data or missing live integrations. Do not claim a visual check you did not run.
