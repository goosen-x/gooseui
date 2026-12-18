# Complete GooseUI component coverage

The user approved implementing the entire gap-analysis list with “делай все”. The scope is the local GooseUI library, its installation registry, English/Russian documentation, previews, and behavioral verification. The existing audit is `docs/research/2026-12-13-shadcn-gap-analysis.md`.

## Approach

Reuse GooseUI's React/Tailwind components and native HTML/CSS features. Native popovers/details, real links/buttons/inputs, logical CSS, and small client islands should carry behavior. Reuse Calendar, Popover, CopyButton, and the existing Empty implementation. Do not copy shadcn or add a competing primitive dependency. Rebuilding every component under matching shadcn names would duplicate working code; wrapping shadcn dependencies would change this library's architecture. This implementation choice is the agent's decision within the user's authorized scope.

## Deliverables

- Date Picker: one date or range, ISO date values, localized trigger, min/max/disabled dates, controlled/uncontrolled value, clear, disabled, form names, Escape/outside dismissal and focus return.
- Hover Card: pointer and keyboard focus opening with delays, safe movement from trigger to panel, Escape/outside dismissal, native popover placement/fallback, arbitrary preview content, disabled and reduced motion.
- Navigation Menu: composable links and independent dropdown panels, at most one open, keyboard navigation/activation/Escape, outside dismissal, responsive and RTL behavior.
- Attachment: standalone file/image card, metadata, explicit upload states/progress/error, separate accessible actions, groups; caller owns upload and object URLs.
- Bubble and Message: composable message surface and author/content/footer/actions layout, alignment, grouping and reactions; no built-in network or AI SDK.
- Message Scroller: follows new/streamed content only while pinned or after explicit request; respects users reading history; preserves anchor on prepended history, jump to message/latest, initial transcript, clean observer/listener teardown.
- Marker: inline, bordered and labeled separator styles; statuses have explicit accessible text and caller-selected live-region semantics.
- Trace: expandable agent/action rows, status/title/details, links or actions; plain structured content, no unsafe HTML or execution.
- Questionnaire: declarative single/multiple-choice and freeform questions, required validation, optional skip, back/next, preserved answers, progress, submit only complete answers, pending/errors and focus management.
- Direction: native `dir` boundary with inherited/explicit direction and small client context/helper where needed; demonstrate nested LTR/RTL, logical CSS and directional keyboard behavior. Do not claim all legacy components have received a full RTL certification.
- Code Block: independent public component/parts for header, text/line numbers/diff/highlight/copy; keep site-specific toast hooks out of registry source. Preserve existing documentation wrapper behavior.
- Empty: reuse and verify existing implementation, keep it in the existing draft registry with its Animated Icon dependency for user acceptance; do not rewrite it.

## Shared requirements

React 19 and existing Tailwind tokens. New CSS dimensions use rem, all click targets use cursor:pointer, native semantic elements and accessible labels, light/dark themes, responsive sizing, reduced motion. API and documentation must agree. Each public item gets English/Russian documentation, usage/props, a working demo and card preview, registry files/dependencies and a review manifest. Existing sources and unrelated dirty changes must be preserved. No Codex configuration edits, purchases, commits, pushes or remote publications are part of this implementation. Existing Skeleton remains independent; its removed Loading Overlay variant must stay removed.

## Completion

Meaningful behavioral tests for interactive components, static semantic tests for presentation parts, strict typecheck, navigation validation, per-file lint/format, valid dependency-closed registry builds, local EN/RU route smoke checks, independent scoped and final review. The previous audit remains a dated baseline; an implementation result records which gaps were closed and verification evidence.

## User clarification — draft workflow

All newly implemented items belong to registry.drafts.json / public/r-drafts and appear as drafts locally. Do not set accepted or promote to the main registry. Preserve every existing user decision, including Empty, exactly. “делай всё” authorizes implementation, not acceptance. AGENTS.md is the binding rule; prior promotion wording in this plan/spec is superseded. Main registry changes from this task must not add these components.
