# GooseUI environments

| Push to | GitHub environment | Site | Container | Loopback port | Image tags |
| --- | --- | --- | --- | --- | --- |
| `dev` | Preview | https://preview.gooseui.pro/ru/docs/pages | `gooseui-preview` | 3016 | `preview-<sha>`, `preview` |
| `main` | Production | https://gooseui.pro | `gooseui` | 3006 | `<sha>`, `latest` |

## Release workflow

1. Branch from `dev` for changes. Open a pull request back to `dev`. Pull requests run checks and build without pushing images or connecting to the server.
2. After merge, check the Preview deployment. Share the catalog or a direct link such as https://preview.gooseui.pro/examples/shop.
3. For a release, review the diff from `dev` into `main` and merge the release pull request. Preserve shared history with a merge commit. Sync any production hotfix back to `dev`.
4. The production build excludes the landing pages. Publishing a preview does not accept a draft registry component.

Both branches run optimized Next.js builds. The workflow runs the checks, the three parts of the browser tests (`scripts/shard.mjs`) and the build side by side, and the deploy waits for all of them. The site is built on the runner, the `Dockerfile` only copies the result. `NEXT_PUBLIC_DEPLOY_ENV` selects the site features at build time. Preview includes blocks and pages and disables analytics. The Nginx vhost in [preview.nginx.conf](preview.nginx.conf) sets the noindex header. Its `snippets/goose-*.conf` files (compression, cache of the build files) are on the VPS and shared by all sites there. Anyone with the URL can view these pages. Keep secrets and personal data out of examples.

## Examples

`pnpm build:pages` exports the five sites under `public/examples`. The workspace uses the repository registry and only pins controls that differ from the current release in `examples/overrides`. When a corresponding registry fix ships, remove its override and retest. Browser demos save reservations separately per browser and never send names or phone numbers. Local interactive development with the separate apps still uses `pnpm dev:pages /path/to/GooseUI-examples`.

## Operations

Each GitHub environment accepts deployments from its own branch. The workflow reuses the repository SSH secrets. The runner passes a short-lived package token to a temporary Docker configuration on the VPS. Each branch reuses unchanged layers of its own last image and has its own deployment lock. No public preview port is exposed. Nginx terminates HTTPS and forwards to loopback.

The server checks the container on its own port and restores its previous image if startup or route checks fail. The first deployment has no previous image. After startup, public checks validate TLS, the registry, MCP and environment-specific URLs. If a public check fails, inspect the failing URL and the selected vhost. To restore a deployed revision, rerun its successful Deploy workflow on the original branch or revert the change on that branch. The previous working image is tagged locally as `gooseui-preview:previous` or `gooseui:previous`. The three newest images of each environment also stay on the server, a release removes older ones.
