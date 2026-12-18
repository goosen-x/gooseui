# GooseUI Component Coverage Implementation Plan

> **For agentic workers:** Use superpowers:subagent-driven-development. Execute the authorized scope continuously. Preserve the user's dirty working tree; no commits or separate checkouts are required. The primary owns shared registry/navigation integration and its stated implementation task. One implementation worker at a time; each owns disjoint files.

**Goal:** Implement all 13 missing/partial/internal/draft topics from the approved shadcn gap analysis in local GooseUI.

**Architecture:** Native HTML/CSS primitives and existing GooseUI components, with small client islands for state/observers. Public reusable code is independent of documentation and demo state.

**Tech Stack:** React 19, TypeScript, Tailwind, Next 16, node:test, Playwright, esbuild.

**Spec:** `docs/superpowers/specs/2026-12-13-shadcn-coverage-design.md`.

## Global Constraints

- Preserve unrelated dirty files and existing public behavior. No commits, pushes, purchases, remote publications or Codex configuration changes.
- Read relevant installed Next docs before writing page/client code. Use vim instead of nano.
- New CSS dimensions use rem and all click targets use cursor:pointer. Use theme tokens, native semantics, light/dark, responsive layout and reduced motion.
- Use existing React/Tailwind dependencies; no new primitive framework or AI SDK. Avoid unsafe HTML for message/code content.
- Every item needs reusable API, bilingual documentation/props/usage, a functional demo, card-preview.tsx, dependency-closed registry entry and review manifest.
- Shared registry.json, registry.drafts.json, public/r outputs, lib/config/{registry,docs-navigation}.ts and generated card-preview indices are owned by primary only.
- Workers are not alone in the codebase: never revert others' work; adapt to concurrent changes. No child agents spawned by workers.
- Tests live in review/shadcn/. The primary provides browser-fixture.mjs; tests should exercise user behavior and actual sources rather than source-string matching.

## Review Focus

- Popovers must not steal focus on pointer hover or leave hidden links focusable; Escape returns focus only when appropriate.
- Date values must be valid calendar dates unaffected by UTC offsets; range completion must not close after its first selection.
- Streaming must not drag users away from history or change their anchor when older messages are prepended.
- Questionnaire back/skip/edit paths must preserve answers and never submit invalid required questions.
- Nested RTL boundaries must not reverse code content or break horizontal keyboard navigation; registry builds must include client files/dependencies.

### Task 1: Chat presentation family

**Owner:** worker. Files: registry/gooseui/ui/{attachment,bubble,message,marker,trace}.tsx and optional matching .client.tsx, corresponding app/[locale]/(docs)/docs/components/<slug>/{page,<slug>-demo,card-preview}.tsx, review/manifests/<slug>.json, review/shadcn/chat-parts.test.mjs. Do not edit shared integration files.

**Interfaces:** Attachment/AttachmentMedia/AttachmentContent/AttachmentTitle/AttachmentDescription/AttachmentActions/AttachmentAction/AttachmentGroup with states idle,uploading,processing,error,done and numeric progress 0..100. Bubble/BubbleContent/BubbleGroup/BubbleReactions/BubbleReaction with alignment start/end and variant default/secondary/outline. Message/MessageAvatar/MessageHeader/MessageAuthor/MessageContent/MessageFooter/MessageActions/MessageAction with side start/end. Marker/MarkerIcon/MarkerContent variants default,border,separator; caller supplies role. Trace/TraceItem/TraceTrigger/TraceTitle/TraceDescription/TraceContent with native details for expandable rows and status pending,running,success,error. Public composition can use existing primitives; preserve independently focusable actions and native semantics. Use text content safely. Trace demos may show plain preformatted output without depending on the concurrent new CodeBlock.

- [ ] Write and run failing semantic/behavior tests: attachment progress/actions and upload state, bubble reaction toggling/caller state, message order/alignment and action labels, marker announcement opt-in, trace disclosure keyboard/open/close and error text.
- [ ] Implement the five components and meaningful EN/RU demos/pages/card previews/review manifests. Props tables must document actual implemented behavior. Keep per-component APIs focused.
- [ ] Run focused tests and per-file Biome; self-review; write task report with RED/GREEN evidence and complete touched-file list. No commit.
- [ ] Primary generates a scoped diff package and dispatches independent task review; fix material findings before integration.

### Task 2: Date Picker, Hover Card and Navigation Menu

**Owner:** primary. Files: registry/gooseui/ui/{date-picker,hover-card,navigation-menu}.tsx and optional matching .client.tsx / date-picker-utils.ts, matching docs folders/review manifests, review/shadcn/{date-picker,hover-card,navigation-menu}.test.mjs.

**Interfaces:** DatePicker discriminated mode single/range matching existing Calendar's ISO values and props; controlled/uncontrolled value, onValueChange, placeholder/labels, locale, minDate/maxDate/disabledDates, name, disabled, clearable, className. Reuse Calendar and Popover. HoverCard/Trigger/Content composable with open/defaultOpen/onOpenChange, openDelay=500ms, closeDelay=150ms, side/align and rem offsets; focus/hover, Escape, safe transit and disabled. NavigationMenu/List/Item/Trigger/Content/Link with optional controlled value, per-item value, native trigger/buttons and one open panel, ArrowLeft/Right/Home/End across triggers using inherited direction, ArrowDown opens and focuses panel, Escape closes and restores trigger, outside dismiss.

- [ ] Write and run failing tests for date/range selection, invalid/min/max dates, form serialization and timezone independence; hover pointer transit/focus/Escape/disabled; navigation mutually exclusive panels, keyboard, outside click, nested RTL.
- [ ] Implement reusable sources, demo pages/card previews/manifests, without altering Calendar/Popover's established API.
- [ ] Run focused tests/typecheck/Biome; independently review this scoped task and fix material findings.

### Task 3: Message Scroller and Questionnaire

**Owner:** fresh worker after Task1 implementation. Files: registry/gooseui/ui/{message-scroller,questionnaire}.tsx and optional matching .client.tsx / helpers, corresponding docs folders/manifests, review/shadcn/{message-scroller,questionnaire}.test.mjs. No shared integration edits.

**Interfaces:** MessageScroller supports children, initial follow='auto'|'always'|'never' or equivalent clearly documented initial behavior, controlled follow option/callback if implemented, scroll target hooks/ref or composable jump controls, scroll-to-latest/message, preserving prepended history; no fixed transcript schema or AI SDK dependency. Questionnaire gets declarative items with stable name,prompt,description,required,multiple,choices and optional freeform input; controlled/default answers, onAnswersChange, onSubmit supporting Promise, labels and renderable text; parts/root or focused data-driven API with a consistent documented contract. Single/multiple/freeform, optional skip, back/next, pending/errors and focus.

- [ ] Write/run failing browser tests: append follows pinned only, user scroll-up survives streamed mutations, prepend preserves anchor, jump controls, initial transcript; required question blocks next, back preserves answer, optional skip, final validation, async pending/error recovery and accessible focus.
- [ ] Implement both and complete localized docs, working demos/card previews/manifests.
- [ ] Run focused tests/Biome, self-review and task report with RED/GREEN and touched-file list. Primary dispatches scoped independent review and fixes material findings.

### Task 4: Draft Code Block, Direction and verified Empty

**Owner:** fresh worker after Task3 implementation. Files: registry/gooseui/ui/{code-block,direction}.tsx and optional .client.tsx, components/docs/code-block.tsx only if safely preserving its props/behavior, existing Empty/AnimatedIcon files only if an actual defect is found, new code-block/direction docs/manifests and existing empty docs if needed, review/shadcn/{code-block,direction,empty}.test.mjs. No central registry/navigation edits.

**Interfaces:** CodeBlock with string content, optional language/title/lineNumbers/wrap/highlightedLines and safe children; parts CodeBlockHeader/Title/Actions/Content/Line/CopyButton/Footer as justified; diff/highlight styling, line numbers excluded from copy. Syntax highlighting may use existing sugar-high, optional on the client; plain text never executed. No hooks/use-copy-toast or app-specific imports in reusable source. Direction sets native dir with a boundary and inherited/explicit direction hook for client keyboard controls, nested ltr/rtl and inherited/default resolution. Existing Empty and AnimatedIcon implementation is reused, verified and reported for promotion by primary.

- [ ] Write/run failing tests: code is escaped, copy excludes numbers/diff markers, controlled highlighted/diff lines render safely; nested direction inheritance/explicit override; existing Empty accessible structure and AnimatedIcon dependency.
- [ ] Implement CodeBlock/Direction and docs/demos/card previews/manifests; verify Empty and report any correction before promotion.
- [ ] Run focused tests/Biome, self-review and report. Primary independent scoped review and material fixes.

### Task 5: Registry, catalog and final verification

**Owner:** primary. Files: registry.json, registry.drafts.json, lib/config/registry.ts, lib/config/docs-navigation.ts, generated card-preview files/public/r JSONs, docs/research implementation-result file, targeted integration tests.

- [ ] Register all 12 new public items plus retain existing Empty/AnimatedIcon as drafts for explicit user acceptance. Preserve other draft statuses and prior unrelated edits. Determine exact registry dependencies/client files from actual imports.
- [ ] Add navigation categories/icons/keywords and registry helper entries; regenerate card previews and public registry using existing generators. Keep site-specific preview/demo code out of installed registry items.
- [ ] Run targeted behavior suites, pnpm typecheck, pnpm validate:nav, changed-file Biome and registry dependency/source parity verification. Do not run broad 884-page test:components.
- [ ] Start local development server if needed, smoke every new EN/RU docs route, check actual demo interactions and inspect representative light/dark/mobile renders using local headless test artifacts. Do not use shared browser preview tools unless the user asks for browser work.
- [ ] Independent whole-change review after scoped reviews; resolve material defects and rerun affected checks. Save implementation results, update plan/ledger and dated audit status accurately; leave local server running for the user.

## User clarification — draft workflow

All newly implemented items belong to registry.drafts.json / public/r-drafts and appear as drafts locally. Do not set accepted or promote to the main registry. Preserve every existing user decision, including Empty, exactly. “делай всё” authorizes implementation, not acceptance. AGENTS.md is the binding rule; prior promotion wording in this plan/spec is superseded. Main registry changes from this task must not add these components.
