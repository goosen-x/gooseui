# Split Button, Weekly Hours and Dynamic Grid Gallery

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task by task.

**Goal:** Deliver the three components chosen in chat as locally reviewable drafts.

**Architecture:** Compose Split Button from Button Group and Dropdown Menu. Keep the Weekly Hours editor's state in a client island, using native time validation and serializable form data. Use CSS Grid and :has() for the gallery, including keyboard focus, touch fallback and reduced motion.

**Tech Stack:** React 19, Next.js 16, Tailwind, native browser APIs. No new dependencies.

**Spec:** The user's “делай” approves the recommended first three components in this conversation. Existing AGENTS.md and add-component skill define draft registration and acceptance.

## Global Constraints

- Preserve all existing work and review decisions; no commits, publication or promotion.
- New items belong only in registry.drafts.json and public/r-drafts.
- English defaults, overridable labels, en/ru docs, theme tokens, rem lengths and pointer cursors.
- Use existing registry controls and small client islands where interaction requires JavaScript.

## Review Focus

- Split menu keyboard navigation, Escape focus restoration and disabled actions.
- Weekly hours: closed days preserve time values and are excluded from validation.
- Invalid or empty time ranges block native form submission; externally controlled values remain authoritative.
- Gallery keyboard focus expands the same cell as hover, including when a focused link and hover coexist.
- Narrow screens, reduced motion, local draft discovery and r-drafts copy/install URLs.

## Tasks

- [x] Write browser behavior tests against the docs pages and observe failures before implementation.
- [x] Implement SplitButton, WeeklyHours and DynamicGridGallery in registry/gooseui/ui, with typed props and no extra dependencies.
- [x] Add translated docs, working demos, static catalog previews and browser support sections using existing probes.
- [x] Add manifests and draft registry/navigation entries; regenerate catalog previews and build both registries.
- [x] Run targeted behavior/accessibility tests, typecheck, lint, browser coverage, navigation validation and JS measurement. Report existing failures separately.

## Execution notes

- Work in place: the workspace already contains substantial user changes. Only edit the new component files and append the necessary entries to shared files.
- Acceptance remains with the user; “делай” authorizes implementation only.

- Additional authorized scope: CSS motion in Message and Attachment, animated hidden removal in the attachment demo, focus restoration and reduced-motion tests.
- Fresh review found discrete gallery track interpolation; reproduced with width samples and fixed by using minmax tracks consistently.
- 46 browser/unit checks passed before final rerun. Global JS measurement is blocked by the pre-existing switch-css CSS-module bundling error.
