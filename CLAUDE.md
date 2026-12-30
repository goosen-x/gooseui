# GooseUI - shadcn/ui Registry

Custom component library based on shadcn/ui with additional UI components and effects.

## CRITICAL: Adding New Components

**ALWAYS use the skill when adding components:**

```
@.claude/skills/add-component/SKILL.md
```

### Mandatory Checklist (DO NOT SKIP!)

1. Create the file in `registry/gooseui/{ui|effects|hooks|lib}/`
2. Add the new item to `registry.drafts.json`; leave `registry.json` unchanged
3. Keep drafts out of `lib/config/registry.ts` (`REGISTRY_ITEMS`); add them only after the owner accepts the named item and asks for promotion
4. Create the docs page in `app/[locale]/(docs)/docs/{components|effects|hooks}/{slug}/page.tsx`, in two languages (en + ru), with TOC IDs on all h2 elements
5. **Add it to navigation: `lib/config/docs-navigation.ts`** ← OFTEN FORGOTTEN! Set `category` to a group id
6. Add `card-preview.tsx` next to the page (default export, no props) and run `node scripts/generate-card-previews.mjs`
7. Run `pnpm registry:build:drafts`, verify the draft locally, and follow the skill's remaining checks. The owner accepts components in the dev review panel; never set `accepted` yourself

### Required component formats and release checks

- For each new component, prepare React with Tailwind, React with hand-written CSS Modules (`<slug>-css`) and a standalone HTML + CSS example with only necessary vanilla JS. Use semantic class names, theme tokens, rem, keyboard focus and reduced motion. Keep all three examples on the same English and Russian docs page using `CodeInstall` and `UsageCode`.
- Follow the component checklist in `.claude/skills/add-component/SKILL.md`. Build both registries and run `pnpm check:components --draft <slug>`. Inspect the catalog card and interactive previews on mobile and desktop in both themes. Report the two draft names together for review. Keep drafts off public CodePen.
- Only after explicit acceptance and publication approval for the pair, publish both registry entries and verify the saved standalone example in the GooseLabs CodePen profile. Update the existing Pen in place. Reopen it and run `pnpm codepen:verify <slug> <saved-pen.json>` with the actual saved editor contents. Commit the matching entry in `review/codepen.json`. Never manufacture proof from local sources.
- Before release run `pnpm registry:build`, `pnpm check:components`, `pnpm test:component-release`, `pnpm test:html-exports`, `pnpm test:css-modules --static` and `pnpm test:mcp`. Verify the live docs, both install URLs, MCP and public Pen after deployment. Report any missing verification. Keep historical exceptions closed to new components.

### Navigation and groups

`lib/config/docs-navigation.ts` is the single source for the sidebar, catalogs, breadcrumbs and search.
The catalogs and the sidebar group items by `category`:

- components: `COMPONENT_GROUPS` — Inputs, Display, Data, Media, Feedback, Navigation, Overlay, Layout, Marketing, Utilities
- effects: `EFFECT_GROUPS` — Text, Scroll, Decor, Interaction
- hooks: `"Hooks"` (no groups, no card preview)

```typescript
{
  slug: "new-component",
  title: "New Component",
  href: "/docs/components/new-component",
  description: { en: "…", ru: "…" },
  category: "Inputs",
  icon: Square,
  keywords: ["…"],
}
```

The "New" badge is not set on the item. Put the slug on top of `LATEST_ITEMS` in the same file: the ten latest published items carry the badge, older ones lose it by themselves.

### Registry rules

- No `next/*` or `next-intl` imports in `registry/**`, default texts in English and overridable via props
- Colors only through shadcn tokens, Tailwind variant keyframes inside the component (`<style href precedence>`), no new npm dependencies without a reason
- Items that depend on other GooseUI items list them as `@gooseui/{slug}` in `registryDependencies`


## Documentation Structure

**IMPORTANT:** All documentation MUST follow the structure defined in:
- `app/[locale]/(docs)/docs/STRUCTURE.md` — full documentation standards
- `app/[locale]/(docs)/docs/components/_TEMPLATE.tsx` — template for new components
- `app/[locale]/(docs)/docs/hooks/use-now/page.tsx` — reference page for a hook (Parameters / Returns instead of Props)

### Section Order (STRICT)

1. **DocsPageNav** — title and navigation
2. **Description** — short component description
3. **Browser Support** — BaselineStatus (if uses modern APIs) ← AT THE TOP!
4. **Preview** — interactive demo (id="preview")
5. **Installation** — CodeInstall (id="installation")
6. **Usage** — UsageCode with the React example (id="usage")
7. **Examples** — use cases with code (id="examples")
8. **Props** — properties table with 4 columns (id="props")
9. **[Components]** — for compound components (optional)
10. **[Features]** — feature list (optional)
11. **[Hook]** — hook documentation (optional)
12. **[References]** — external links (optional)

### Reference Example

See `morphing-dialog/page.tsx` as the reference implementation.

### Style Standards

- Container: `space-y-8`
- Preview background: `bg-muted/30 rounded-lg`
- Props table: 4 columns (Prop, Type, Default, Description)
- Table header: `bg-muted`, `p-3`, `font-medium`

## Important Notes

- All h2 elements in docs MUST have `id` attributes for Table of Contents
- Use `<CodeInstall slug="{slug}" />` and `<UsageCode slug="{slug}" react={example} />` for components. Hooks keep InstallCommand.
- Use `<DocsPageNav title="..." />`; prev/next links are generated from navigation
- Interactive demos should use `customToast` from `@/lib/toast`

## Registry

GooseUI is an official shadcn registry. Install components with:
```bash
npx shadcn@latest add @gooseui/{name}
```
