# GooseUI

Create and check Next.js App Router sites. Use Node.js 22.21+ and pnpm 9 for a new app.

```sh
npx @goose-labs/gooseui create my-site --install
cd my-site
pnpm exec playwright install chromium
npx @goose-labs/gooseui check
pnpm dev
```

The starter includes demo content, an editable Builder document and a pinned dependency on `@goose-labs/core` from npm. Replace sample data, check links and connect any forms before going live. Use `create my-site --document` for the Builder JSON alone.

From an existing Next.js project with pnpm or npm, run `npx @goose-labs/gooseui init --dry-run`, review the paths and run `npx @goose-labs/gooseui init --install`. Commit your manifest and lockfile together. Run `npx @goose-labs/gooseui add badge --dry-run` to preview a registry component, and remove the flag to install it.

`doctor` checks installation. `check` also builds and runs the project's check:ui script. Specify routes under gooseui.pages in package.json. Run `npx @goose-labs/gooseui@latest update --dry-run` before `npx @goose-labs/gooseui@latest update --install`. Use `npx @goose-labs/gooseui@latest versions .. --all` to compare projects. Updates target the Core version tested with that CLI. Use `--to X.Y.Z` for a specific version. Changing a major version or a minor version before 1.0 requires `--breaking`. Review legacy vendor edits before migration.

[Project and CLI documentation](https://github.com/gooselabs-x/gooseui/tree/dev/scripts/cli)
