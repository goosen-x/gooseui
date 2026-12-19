// First run: pnpm dev:pages /path/to/GooseUI-examples
// Subsequent runs reuse the local path. Existing servers stay untouched.
import { spawn } from "node:child_process"
import {
  accessSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import { join, resolve } from "node:path"
import { localPages } from "../lib/config/local-pages"
import { localPageStatus } from "../lib/local-page-status"

const config = ".local-pages/root"
const next = "node_modules/next/dist/bin/next"
const docsPort = 3096

async function main() {
  const root =
    process.argv[2] ||
    (existsSync(config) && readFileSync(config, "utf8").trim())
  if (!root) throw new Error("Run pnpm dev:pages /path/to/GooseUI-examples")
  const projects = [
    { name: "GooseUI", port: docsPort, cwd: process.cwd() },
    ...localPages.map(({ name, port, slug }) => ({
      name,
      port,
      cwd: resolve(root, slug),
    })),
  ]
  for (const { cwd } of projects) accessSync(join(cwd, next))
  const running = await Promise.all(
    projects.map(async (project) => {
      const status = await localPageStatus(project, 10000)
      if (status === "unavailable") {
        throw new Error(
          `Could not verify ${project.name} on port ${project.port}.`,
        )
      }
      return status === "ready"
    }),
  )
  mkdirSync(".local-pages", { recursive: true })
  for (const { slug } of localPages) {
    copyFileSync(
      join(root, "screenshots", `${slug}-1280init.png`),
      `.local-pages/${slug}.png`,
    )
  }
  writeFileSync(config, resolve(root) + "\n")

  const children = projects.flatMap(({ cwd, name, port }, index) => {
    console.log(
      `${name} · ${port} · ${running[index] ? "running" : "starting"}`,
    )
    if (running[index]) return []
    const child = spawn(
      process.execPath,
      [next, "dev", "--hostname", "127.0.0.1", "--port", String(port)],
      {
        cwd,
        stdio: "inherit",
      },
    )
    child.on("exit", (code) => {
      if (code) process.exitCode = code
    })
    return [child]
  })
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      for (const child of children) child.kill(signal)
    })
  }
  console.log(`http://localhost:${docsPort}/ru/docs/pages`)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
