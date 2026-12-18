# Three component drafts and message motion

Implemented locally on 2026-12-13. No acceptance decisions, promotions, commits or publication.

## Components

- `registry/gooseui/ui/split-button.tsx`: primary action and menu alternatives, composed from Button, Button Group and Dropdown Menu. Keyboard navigation and focus restoration are inherited from the menu.
- `registry/gooseui/ui/weekly-hours.tsx`, `weekly-hours.client.tsx` and `weekly-hours-time.client.tsx`: seven-day hours editor; typed HH:mm inputs and a themed Popover with hour/minute columns, closed days, copy to open days, controlled/uncontrolled state, form reset, validation and hidden JSON submission. Same-day intervals only. The operating-system time picker is never used.
- `registry/gooseui/ui/dynamic-grid-gallery.tsx`: up to six photographs, CSS expansion on hover/focus, balanced touch fallback, reduced motion. Grid tracks use matching minmax shapes to interpolate smoothly.

Each has en/ru docs, demos, catalog preview, review manifest, navigation entry and an item in `registry.drafts.json`. Install commands resolve to `/r-drafts/`. Local stock photography and its sources are in `public/demo/dynamic-grid-gallery/`.

## Additional requested motion

- Message: entrance and avatar reveal, action press feedback.
- Attachment: entrance, hover feedback, file-icon tilt, download-icon feedback, animated hiding through `hidden` and discrete display transitions.
- Both expose `animated={false}` and respect reduced motion.
- The attachment demo keeps the card mounted during removal and moves keyboard focus between remove and restore controls.
- Browser support IDs: Split Button — `popover`, `anchor-positioning`, `starting-style`; Gallery — `has`; Weekly Hours — `popover`, `anchor-positioning`, `starting-style`, `transition-behavior`; Attachment — `transition-behavior`. All already have browser probes.

## Verification

- `node --test review/shadcn/*.test.mjs review/components/next-components.test.mjs`: 46 passed, 0 failed.
- `pnpm typecheck`: passed.
- `pnpm lint`: exit 0; two pre-existing warnings in Pagination/Switch docs and an informational fragment diagnostic in Data Table.
- `pnpm check:browser`: passed, 68 known probes.
- `pnpm validate:nav`: passed, 165 items.
- `node scripts/generate-card-previews.mjs`: generated 129 previews.
- `pnpm registry:build:drafts` and `pnpm registry:build`: passed.
- Main registry, published registry configuration and review decisions were byte-identical to their pre-task snapshots. New slugs exist in `public/r-drafts/` and are absent from `public/r/`.
- Browser checks: English desktop/light and Russian mobile/dark, no page overflow or browser exceptions, correct draft install URLs and catalog links. The gallery also renders without JavaScript.
- Attachment demo: remove/restore, keyboard focus, reduced motion and axe scan passed. Gallery axe scan passed after eliminating duplicate image/caption names.
- Fresh independent review found one gallery interpolation issue. A regression test reproduced the jump; consistent minmax tracks fixed it, and the final 46-test run passed.

## Limits of verification

The global `node scripts/measure-js.mjs` command fails on the existing `switch-css` CSS Module import because its esbuild invocation has no output path. A separate measurement of the new entries before the themed Weekly Hours time picker was added succeeded: approximate minified gzip bundles excluding shared React and cn utilities are 4,399 bytes for Split Button and 3,982 for Weekly Hours; Gallery has no client boundary.

The selected light theme's existing primary button tokens trigger an axe contrast finding on the Split Button primary action and Weekly Hours submit button. The new components use the shared Button tokens; this task does not change the site's theme palette. Dark previews passed.

## Time picker update

Replaced all system time controls in Weekly Hours with text inputs and themed Popover hour/minute columns. Typed HH:mm, keyboard navigation, disabled/read-only states, format/range validation, copying and form reset remain supported. Popup axe scans pass in both themes and no native time inputs remain. The full browser/unit run passes 48 tests.
