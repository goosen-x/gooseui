# GooseUI publication to 21st

This directory contains publication tooling and a portable archive of the prepared source/demo pairs. Codex configuration is outside this workflow. The Mega Menu accessibility correction is synchronized between its registry source, public install artifact, and staged publication.

The current working data lives in `/tmp/goose-21st-audit`. `artifacts/status.json` contains a sanitized progress snapshot; it never includes authentication tokens or one-time review grants. The authenticated raw ledger stays outside the repository.

## Validation

```sh
node --test review/21st/standalone.test.mjs review/21st/state.test.mjs review/21st/queue.test.mjs review/21st/mega-menu.test.mjs
node review/21st/verify.mjs
node review/21st/audit.mjs --sources
```

`verify.mjs` checks the staged component/demo pairs with strict TypeScript. `audit.mjs` verifies original component IDs, library membership, unchanged Featured listings, new slugs, and the exact published reusable source.

The Mega Menu browser regression checks that links in a closed panel leave the accessibility tree and become available again when its native disclosure opens.

## Publication

```sh
node review/21st/publish.mjs prepare --slugs explicit,slugs --concurrency 3
node review/21st/media.mjs
# Inspect the generated light/dark images before approving these exact sources.
node review/21st/publish.mjs approve --slugs explicit,inspected,slugs
node review/21st/publish.mjs publish --slugs explicit,approved,slugs --concurrency 3
node review/21st/snapshot.mjs
```

One runner owns the ledger at a time. It records draft refs as soon as the CLI returns them, binds approval to the source hash, preserves existing component IDs, and submits each successful publication for review. A failed operation leaves a resumable record.

When the server capture queue is delayed, the official `--preview` option can use an inspected screenshot of the exact staged demo. The private ledger binds that image to both its file hash and source hash. Dark-theme captures and runtime/type verification remain required before approval.

Creation is limited to 20 drafts per hour. Resume the recorded draft when a build, media job, or network request fails. If creation returned no ref, inspect the account's latest drafts before retrying: a server-created draft can survive a lost response. Never replace an existing component with a new listing to work around an update error.

`blocked_external` records need the underlying 21st restriction resolved before another publication attempt. Managed-by-21st HTTP 403 responses must be retained as external review blocks.

A publish HTTP 500 can arrive after the server committed the update and consumed its revision proof. Before creating another revision, compare both the published reusable source and the actual published usage demo against the staged files, preserving the original component ID and library. Record independent proof before reconciling the ledger or resubmitting. A matching component alone is insufficient when only its demo changed.
