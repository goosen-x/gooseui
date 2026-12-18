<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Иконки

- Не использовать иконку `Sparkles` и её визуальные аналоги в интерфейсе, превью и примерах GooseUI.

## Component review workflow

- Before creating or changing any registry component, effect, hook, or helper, read `CLAUDE.md` and `.claude/skills/add-component/SKILL.md`, then the referenced `app/[locale]/(docs)/docs/STRUCTURE.md` and component `_TEMPLATE.tsx`. Apply the project-specific skill before generic planning or design workflows.

- Create new components as drafts: `registry.drafts.json`, `public/r-drafts/`, and draft entries in local documentation/catalog navigation.
- Drafts do not belong in `lib/config/registry.ts` (`REGISTRY_ITEMS`); add them there only after the user accepts them and requests promotion.
- Implementation requests such as «делай всё», «продолжай», successful tests, and an agent's own review do not authorize accepting components.
- Change a component's review status to `accepted` or promote it to `registry.json` / `public/r/` only after the user explicitly accepts that named component or an identified batch.
- Preserve existing user-authored review decisions. Do not silently accept, reject, or reset other components.
- Before calling registration complete, verify that each newly implemented component is visible locally as a draft, exists in the draft install registry, and is absent from the main install registry. Draft install/copy links must use `r-drafts`.
- The agent owns implementation and verification; the user owns acceptance. Leave a concrete, locally reviewable draft before asking for acceptance.
