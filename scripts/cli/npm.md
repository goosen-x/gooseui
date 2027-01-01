# GooseUI

Create and check Next.js App Router sites. Use Node.js 22.21+ and pnpm 9 for a new app.

```sh
npx @goose-labs/gooseui create my-site --install
cd my-site
pnpm exec playwright install chromium
npx @goose-labs/gooseui check
pnpm dev
```

The starter includes demo content, an editable Builder document and a local copy of Core in `vendor/gooseui-core`. The app imports it as `@gooseui/core`. Replace sample data, check links and connect any forms before going live. Use `create my-site --document` for the Builder JSON alone.

From an existing Next.js project with pnpm or npm, run `npx @goose-labs/gooseui init --dry-run`, review the paths and run `npx @goose-labs/gooseui init --install`. Commit vendor/gooseui-core with your manifest and lockfile. Copy it before installing dependencies in Docker. Run `npx @goose-labs/gooseui add badge --dry-run` to preview a registry component, and remove the flag to install it.

`doctor` checks installation. `check` also builds and runs the project's check:ui script. Specify routes under gooseui.pages in package.json. Run `npx @goose-labs/gooseui@latest update --dry-run` before `npx @goose-labs/gooseui@latest update --install`. An upgrade stops when managed files contain local edits.

[Project and CLI documentation](https://github.com/gooselabs-x/gooseui/tree/dev/scripts/cli)
