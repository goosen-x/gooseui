---
name: gooseui
description: Build, update and verify React sites using GooseUI registry controls throughout. Use for new sites, landing pages, stores, booking flows, portfolios and dashboards when the user requests GooseUI, @gooseui or gooselabs, or the project already uses this registry. Use for GooseUI Builder projects, Core layout selection, site checks and Next.js export.
---

# Build a site with GooseUI

Turn the brief into a working page or flow in the current project. Follow the user's language, assets and constraints. For a short brief, infer the audience, primary action and a fitting visual direction. Make reversible design decisions and continue through implementation and testing. Ask only when a missing fact prevents a useful result or the next action requires permission.

## Local fonts on every site

- Store all fonts and their redistribution licenses in the repository. Include every weight, style and language the site uses. Load files from the site origin via local CSS or `next/font/local`. Never use `next/font/google`, Google Fonts links, remote font CSS, third-party font files or preconnects. Apply this to existing sites, new sites, previews, demos and exports.
- Run `node <skill>/scripts/check-local-fonts.mjs` from the site root before a build. Also inspect the browser network log on a cold and repeat visit. Check Cyrillic, digits and ₽ where relevant. Check the rendered face with the network offline after first load.
- Use fingerprinted font URLs with `Cache-Control: public, max-age=31536000, immutable`. For stable filenames use a finite positive cache lifetime and revalidation. Never mark an unversioned, replaceable asset immutable. Ensure preload and CSS request the identical URL and use compatible CORS settings.

## Build the layout from GooseUI

- For every screen, including the first mockup, demos and alternatives, select the actual GooseUI components and documented variants first. Build the layout around them. Use the same components in the approved design and implementation.
- **Changing an existing component requires the user's explicit prior approval of that specific change.** This includes defaults for size, padding, spacing, typography, colour, radius, icons, motion, interaction and states. This applies equally to registry source, installed copies, props, className, style, CSS, theme variables and wrappers. Choosing a documented variant, supplying content and arranging components externally are fine when their characteristics stay intact.
- A reference, approval of a layout, a passing test or a deployment request does not approve an override. If the user already explicitly requested the exact change, proceed within that scope. Otherwise adapt the layout. If a change is essential, identify the component, current behaviour and proposed difference and obtain approval before changing it.
- When no component or documented composition covers the need, check synonyms and drafts. Create or complete the missing component **in GooseUI first**, register it as a draft, add it to the library's demo interface and test it there. Follow the library's acceptance and publication workflow before installing it in the target project. Never build a substitute in the consuming app or create a duplicate to bypass approval.
- Before showing a mockup, handing off code or releasing, run `node <skill>/scripts/check-controls.mjs --overrides <authored JSX/TSX files>` from the target project. Review every flagged prop against the library example, including nested slots. Check external CSS and wrappers manually. Verify the actual rendered controls at rest, on hover, keyboard focus, active/selected, disabled and error states where applicable, on desktop and phone. Remove unapproved deviations introduced by the task. A clean static report cannot establish visual parity.

## Choose the project workflow

- For a small fix, keep the current stack and change only the requested area. For a component or one section, inspect the installed source and the public registry first. With shadcn MCP, check the project's registries, search `@gooseui` by behavior and type, view the item and get the add command. Review the CLI dry run for file conflicts. A registry slug such as `@gooseui/hero-cover` and a Builder variant such as `hero-15` belong to different catalogs. Resolve each in its own catalog.
- For a new one-page GooseUI site, an existing Builder document or its Next.js export, use the local Core workflow below when available. Respect manual edits in exported apps. For a multi-page app or an existing codebase without a Builder document, use the registry workflow and keep the project structure.
- Discover the connected MCP tools before using them. `get_site_kit` suggests controls from a sanitized brief. Create the project locally. Keep project files, contacts, submissions, credentials and private URLs local. Use only published assets for public work. Preview availability does not grant release rights.

## Work with GooseUI Core

Use a trusted GooseUI checkout with the `gooseui` package script and installed dependencies. Check its `scripts/cli/README.md` for runtime requirements. Set `GOOSEUI_ROOT` to its absolute physical path. Use absolute paths for the target project, input files and output. Check the installed commands with `pnpm --dir "$GOOSEUI_ROOT" --silent gooseui --help --json`. If unavailable, use the registry for ordinary UI work. For a required Builder handoff, locate the compatible checkout or request its location. Use only documented commands and schemas.

Set `P` to the existing document, or set `DIR` to a fresh project directory for creation. Reserve a separate new directory `OUT` for the standalone app. Define this helper in the working shell.

```sh
run_gooseui_project() { pnpm --dir "$GOOSEUI_ROOT" --silent gooseui "$@"; }
```

**Start from facts.** Identify the visitor, primary action and its real destination. For a new one-page draft only, use `run_gooseui_project create "$DIR" --preset local-business --locale ru --json` (or `en`) and `P="$DIR/gooseui.project.json"` before checking it. Alternatively, copy an appropriate demo JSON from `examples/presets` to a new local file. Only `local-business` is registered for `create`. Do not invent prices, reviews or working integrations.

```sh
run_gooseui_project check --project "$P" --json
run_gooseui_project list --category hero --json
```

1. **Edit safely.** Inspect the document and its version. Preserve IDs, shared content references and link targets. Use `run_gooseui_project company --content "$FIELDS"` with a local JSON patch containing confirmed name, phone, email or address. Check separate branch contacts. Use `add` for new sections and `replace` for a specific layout. For copy changes outside the CLI, edit a working copy by content ID, validate it and check the original has not changed before saving.
2. **Choose layouts after filling content.** Compare `run_gooseui_project auto --project "$P" --width 390 --dry-run --json` with the same preview at 1280. Inspect the reason and proposed changes, respect deliberate layout choices and scope to `--id` for a single section. One adaptive layout is saved per section. For `company`, `add`, `replace` and `auto`, include `--project "$P" --dry-run --json`. Apply intended edits with the same arguments, replacing `--dry-run` with `--if-revision "$REV"` from that preview's `data.revision`. On conflict, re-read and recompute. Use `issues[].path` and compatible alternatives to correct failures without discarding content.
3. **Verify and hand off.** For a complete page or release review, run `run_gooseui_project check --project "$P" --release --json`. Resolve findings or label the result as a draft with specific missing inputs. For requested source, preview `run_gooseui_project export --project "$P" --out "$OUT" --dry-run --json`, review assets and integrations, then omit `--dry-run`. Run `pnpm install` and `pnpm build` in the export directory. Verify the primary action, links, header and responsive layout, and reopen the saved JSON in a matching Builder when available. Return the editable document and requested source. A static check cannot prove form delivery. Do not submit real leads or publish without authorization.

For hand-written UI and controls added around a generated site, follow the registry and verification steps below. Keep generated section markup intact unless the task calls for customization.

## Use GooseUI for every control

Before writing UI, map each interaction to a published GooseUI item. Include mobile navigation, secondary actions, dialogs, form steps, filters, empty and error states. The site kit is a starting list. Search the main registry for every missing item, including controls added during iteration.

- When GooseUI covers the behavior, install or reuse its actual implementation. Never substitute raw controls, lookalikes, another library or a same-named local component. A simple control still counts. A booking flow may need `Select` and `SelectOption`, `Field`, `Dialog` and `Button` alongside `BookingCalendar`. Look up `compare-slider` for before/after and `details-accordion` for FAQs.
- Map actions by behavior at every iteration, including enhancements you invent after the brief. Inventory the header, section controls, footer, overlays, keyboard and phone variants. A link to a destination can stay a link. A link, icon or generic Button that performs a specialized action requires a lookup before writing it. Examples include scroll-to-top, burger-button, copy-button, share-buttons, language-switcher, theme-toggle and add-to-calendar. A matching import elsewhere does not cover this instance. Pass short, sanitized action descriptions in get_site_kit.interactions. For each returned candidate inspect get_component. Follow search_components for every unmatched action. Keep this inventory local and compare it with the rendered page.
- Compose layouts, semantic HTML, navigation links, domain logic and styling freely around those controls. Preserve the registry component's behavior, accessibility and client boundaries. Native elements inside installed GooseUI source are expected.
- If a search misses, try synonyms and inspect the full main index. A missing kit entry or a failed install does not mean the component is absent. Compose existing GooseUI primitives first. If a new control is still necessary, follow the library-first process above. Keep acceptance separate from drafting.

## Preserve the behavior of each installed component

- Distinguish an action from its indicator. Keep one focus target for one action. A decorative icon inside a card must not look like a second button. If there are two independent actions, use separate sibling controls with accurate names and keyboard behavior. Keep the registry's own indicators, such as the rotating plus in DetailsAccordion. Verify that focus outlines clear the text, icons, separators and expanded content without layout movement.
- Before composing a control, read its public props, rendered source, client helpers and reference example. Identify where it belongs, when it is visible, how it opens and closes, which element scrolls, and what keyboard, focus and mobile behavior the visitor relies on. Record only the relevant expectations in a local test.
- Start with the unmodified component. Use its documented variants, theme variables and content props. Fit the layout around it. A reference image, an old placeholder's position or a shorter implementation does not authorize changing its behavior. Preserve the defaults unless the user explicitly approved the specific deviation in advance. Describe any requested deviation in the test and final handoff.
- Review className, style, props, global selectors, positioned or transformed ancestors and wrapper events against those expectations. Prove the result on the rendered page, including a state before the action and a state after it. Don't use forced clicks, an automatic scroll to a missing control, or a test that bypasses the relevant interaction. If verification fails, remove the override or fix the composition before updating the reviewed inventory.
- The checker fingerprints the JSX configuration of installed UI imports. It cannot infer computed CSS, dynamic values, every alias or runtime behavior. A matching inventory alone is insufficient. Run the behavior tests as part of the site's checks.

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

## Match the theme and nested shapes

For Tailwind 4 bind --radius-lg to var(--radius), sm and md to the same token minus 0.25rem and 0.125rem, and xl to the token plus 0.25rem in @theme inline. Default --radius is 0.625rem. Reuse an existing compatible scale. Use the same CSS variables to set the actual parent radius, padding, border and inner shape. For concentric corners compute max(0rem, outer radius - border width - padding - any further inset) on each axis. With 0.625rem outside and 0.25rem padding the inner radius is 0.375rem. Verify the computed styles of the first and last selected items, focus ring, hover and moving indicator, including with another base radius. Never apply this formula to unrelated shapes. Avoid decorative sequence numbers and ambiguous counts. Place useful counts next to their results with explicit units.

For adjacent filters, set `--control-height` and `--radius` once on the row. Segmented OptionPicker, default horizontal Tabs and medium Select share defaults of 2.25rem and 0.625rem. For example, use 2.75rem and 0.875rem for a taller row. Match font size, weight and line height across the selected labels. Avoid independent height and radius overrides. Check actual top and bottom alignment, text, outer corners and active inset at phone and desktop widths before and after a filter change. Compare the open development page with a full reload, since a hoisted React stylesheet can retain old rules during Fast Refresh. Allow long labels to wrap or move controls to another row without clipping.

Keep icon-only close buttons circular, with equal width and height and a 50% radius or rounded-full. Verify the hit area, background and focus ring at rest, on hover and during keyboard focus. Do not apply a panel's corner formula to the close icon. Preserve normal button sizing for text actions.

Preserve ScrollToTop's fixed viewport placement and scroll threshold unless the user specifically requests a different behavior. Render page-level variants outside the footer and transformed ancestors. Test the actual page at the top, mid-scroll before reaching the footer, and at the bottom. Verify the button stays in the same viewport corner, avoids footer content and returns to the top by click and keyboard. Do not scroll the button itself into view to test this.

## Complete the main action

Wire navigation, forms, filters, drawers and links to real states or destinations. Build the shortest useful end-to-end path. Localize component labels, validation and dates. Preserve input after errors. Include empty, pending and recovery states where relevant. If a service is unavailable, support a clearly marked local demo or draft with a useful output. Never report that a reservation, payment or message reached a real service without confirmation.

## Inspect and improve before handing over

Use a repeatable local check. Copy scripts/check-controls.mjs from this skill into the target project, or request get_site_kit with includeAudit=true and save audit.source. For web-only setup fetch https://gooseui.pro/gooseui-audit.mjs as check-controls.mjs. Inspect it before running. Adapt the following paths to the project. Include all authored routes, components and wrappers recursively. Exclude only verified installed registry files. For other CSS stacks check the equivalent tokens in the browser instead of passing --theme.

1. Run `node check-controls.mjs --theme app/globals.css --exclude components/ui --inventory app components`. The output is local and may contain private strings. Review every row, including ordinary links, generic actions, composed controls and third-party wrappers. Check the source of each import. Search again for each behavior added since planning. Resolve every duplicate before proceeding.
2. Save the reviewed JSON array as gooseui-controls.json. Run `node check-controls.mjs --theme app/globals.css --exclude components/ui --review gooseui-controls.json app components` in the project build or existing CI checks. Never regenerate the baseline automatically during build. When a check fails, inspect the diff, search for the new action and update only the verified entries. Keep unrelated checks intact.
3. Verify the rendered states. The checker can miss dynamic handlers, changes inside referenced functions, custom CSS and runtime-only controls. Compare those manually. If a checker cannot run, perform the same inventory and theme review manually and disclose the gap. Test closing each modal with normal motion as well as reduced motion. Keep content and dimensions stable until the exit completes. Test Escape, close, submit, rapid reopen and focus restoration.

### Check the finished screens

The control audit reads source files. It does not see a cut table, an error printed as it came from the log, old data that looks fresh or a state told by colour alone. Run the screen check for that. Copy scripts/check-screen.mjs and scripts/screen-rules.mjs from this skill, request the check_screen tool with includeSource=true, or fetch https://gooseui.pro/gooseui-screen.mjs. Inspect it before running. It opens the pages in an installed Chrome with an empty profile, clicks nothing and sends nothing.

1. Start the project and run `node check-screen.mjs http://localhost:3000/ http://localhost:3000/orders --lang en --json screens.json --html screens.html` with every screen, the first screen first. Use --lang ru for a Russian speaking owner. For pages behind a login start Chrome with --remote-debugging-port=9222 and add --connect http://127.0.0.1:9222.
2. Fix the important findings, then the noticeable ones. Each finding names the component that solves it. Pass the finding ids to check_screen for the documentation links and one install command. Judge every finding against the purpose of the screen and leave out the ones that do not apply.
3. Open screens.html, look at each screenshot and answer the questions at its end. They cover what a program cannot see: whether the first view answers why the person came, whether texts contradict each other, whether strangers understand the words.
4. Run the check again and compare. Tell the owner in plain words what was wrong, what is fixed and what is left. Do not list finding ids.

Always trace imported controls and custom wrappers to verified GooseUI sources, including composite interactions the checker cannot identify. Check the rendered result against the interaction list. Fix unresolved substitutions before declaring completion. Disclose any approved exceptions.

Run the project's type check and production build or nearest equivalents. With a browser available, inspect the rendered page at phone and desktop widths, including a long localized label. Check the first viewport for a clear focal point, readable contrast and an obvious next action. Check the rest for repeated filler, awkward line breaks, missing media, overflow and clipped focus. Exercise the primary action and one failure or empty state. Test keyboard operation, narrow navigation and the console. Correct issues, then repeat the affected checks.

Return the working URL or entry file, what the visitor can do, verification performed and any demo data or missing live integrations. Do not claim a visual check you did not run.
