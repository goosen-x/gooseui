<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Иконки

- Не использовать иконку `Sparkles` и её визуальные аналоги в интерфейсе, превью и примерах GooseUI.

## Control reuse and geometry

When building a site with GooseUI, review the purpose of every interactive element against the registry, including late additions, footer actions and mobile controls. Follow skills/gooseui/SKILL.md and check the reviewed inventory before delivery.

Preserve the documented behavior of each installed control unless the user requests a change. Check placement, visibility, states and keyboard behavior against the reference before approving a local override. Verify real page interactions without forcing visibility. A valid import or a refreshed inventory alone is insufficient.

For nested surfaces that follow the same corner, calculate each inner radius from the actual outer radius minus the border, padding and any other inset on that axis, clamped to zero. Use shared CSS variables. Check a second theme, the selected and focus states and animated indicators. Keep modal content mounted throughout exit and verify with motion enabled.

For grouped filters, share --control-height and --radius on the row. Compare measured bounds, typography and corners of OptionPicker, Tabs and Select on desktop and phone. Check both Fast Refresh and a full reload when changing hoisted styles.

## Component review workflow

- Before creating or changing any registry component, effect, hook, or helper, read `CLAUDE.md` and `.claude/skills/add-component/SKILL.md`, then the referenced `app/[locale]/(docs)/docs/STRUCTURE.md` and component `_TEMPLATE.tsx`. Apply the project-specific skill before generic planning or design workflows.

- Create new components as drafts: `registry.drafts.json`, `public/r-drafts/`, and draft entries in local documentation/catalog navigation.
- Drafts do not belong in `lib/config/registry.ts` (`REGISTRY_ITEMS`); add them there only after the user accepts them and requests promotion.
- Implementation requests such as «делай всё», «продолжай», successful tests, and an agent's own review do not authorize accepting components.
- Change a component's review status to `accepted` or promote it to `registry.json` / `public/r/` only after the user explicitly accepts that named component or an identified batch.
- Preserve existing user-authored review decisions. Do not silently accept, reject, or reset other components.
- Before calling registration complete, verify that each newly implemented component is visible locally as a draft, exists in the draft install registry, and is absent from the main install registry. Draft install/copy links must use `r-drafts`.
- The agent owns implementation and verification; the user owns acceptance. Leave a concrete, locally reviewable draft before asking for acceptance.

### Required component formats and release checks

- For each new component, prepare React with Tailwind, React with hand-written CSS Modules (`<slug>-css`) and a standalone HTML + CSS example with only necessary vanilla JS. Use semantic class names, theme tokens, rem, keyboard focus and reduced motion. Keep all three examples on the same English and Russian docs page using `CodeInstall` and `UsageCode`.
- Follow the component checklist in `.claude/skills/add-component/SKILL.md`. Build both registries and run `pnpm check:components --draft <slug>`. Inspect the catalog card and interactive previews on mobile and desktop in both themes. Report the two draft names together for review. Keep drafts off public CodePen.
- Only after explicit acceptance and publication approval for the pair, publish both registry entries and verify the saved standalone example in the GooseLabs CodePen profile. Update the existing Pen in place. Reopen it and run `pnpm codepen:verify <slug> <saved-pen.json>` with the actual saved editor contents. Commit the matching entry in `review/codepen.json`. Never manufacture proof from local sources.
- Before release run `pnpm registry:build`, `pnpm check:components`, `pnpm test:component-release`, `pnpm test:html-exports`, `pnpm test:css-modules --static` and `pnpm test:mcp`. Verify the live docs, both install URLs, MCP and public Pen after deployment. Report any missing verification. Keep historical exceptions closed to new components.
