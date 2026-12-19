import { execFileSync } from "node:child_process"
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"

// Install just the UI dependencies of these examples from this checkout.
// Pinned fixes stay isolated until their registry changes are released.
const ui = "examples/components/ui"
rmSync(ui, { recursive: true, force: true })
mkdirSync(ui, { recursive: true })
for (const file of ["lib/slot.tsx", "lib/utils.ts", "registry/gooseui/lib/ics.ts", "registry/gooseui/lib/phone-countries.ts"]) {
  copyFileSync(file, "examples/" + file.replace("registry/gooseui/", ""))
}

function installImports(source, relative = false) {
  for (const [, prefix, name] of source.matchAll(/from\s+["'](@\/components\/ui\/|\.\/)([\w.-]+)["']/g)) {
    if (prefix === "./" && !relative) continue
    const to = join(ui, name + ".tsx")
    if (existsSync(to)) continue
    const pinned = join("examples/overrides", name + ".tsx")
    const from = existsSync(pinned) ? pinned : join("registry/gooseui/ui", name + ".tsx")
    const code = readFileSync(from, "utf8")
      .replaceAll("@/registry/gooseui/ui/", "@/components/ui/")
      .replaceAll("@/registry/gooseui/lib/", "@/lib/")
    writeFileSync(to, code)
    installImports(code, true)
  }
}
for (const file of readdirSync("examples/app", { recursive: true })) {
  if (file.endsWith(".tsx")) installImports(readFileSync(join("examples/app", file), "utf8"))
}

execFileSync("pnpm", ["--dir", "examples", "build"], { stdio: "inherit" })
rmSync("public/examples", { recursive: true, force: true })
cpSync("examples/out", "public/examples", { recursive: true })
