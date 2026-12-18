import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve, join } from "node:path"
import ts from "typescript"
import { prepareStandalone } from "./standalone.mjs"

const root = process.cwd()
const work = "/tmp/goose-21st-audit"
const output = join(work, "packages")
const inventory = JSON.parse(readFileSync(join(work, "publish-inventory.json"), "utf8"))
const registry = new Map(JSON.parse(readFileSync(join(root, "registry.json"), "utf8")).items.map((item) => [item.name, item]))
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
mkdirSync(output, { recursive: true })
writeFileSync(join(output, "package.json"), JSON.stringify({
  name: "gooseui-21st-publications", private: true,
  dependencies: packageJson.dependencies,
  devDependencies: packageJson.devDependencies,
}, null, 2))
const selected = process.argv.includes("--slug") ? process.argv[process.argv.indexOf("--slug") + 1] : null
const oldManifest = existsSync(join(work, "package-manifest.json")) ? JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8")) : {}
const targets = [
  ...inventory.existing.filter((item) => item.remote?.reviewStatus === "needs_changes" && !["animated-timer", "toast"].includes(item.slug)),
  ...inventory.missing,
].filter((item) => !selected || item.slug === selected)

for (const item of targets) {
  const entry = resolve(root, item.sourcePaths[0])
  const directory = join(output, item.slug)
  const componentFile = join(directory, `${item.slug}.tsx`)
  const demoInput = join(work, "demo-sources", `${item.slug}.tsx`)
  const demoFile = join(directory, `${item.slug}.demo.tsx`)
  try {
    mkdirSync(directory, { recursive: true })
    const component = prepareStandalone(entry, { rootDir: root })
    writeFileSync(componentFile, component.code)
    const record = {
      slug: item.slug, name: item.name,
      remoteSlug: item.remote?.slug ?? `gooseui-${item.slug}`,
      componentRef: item.remote?.ref ?? null,
      description: registry.get(item.slug)?.description ?? `${item.name}: a reusable, accessible GooseUI component with semantic theme tokens and responsive examples.`,
      componentFile, demoFile: null, dependencies: component.dependencies,
      sourcePaths: component.sources, state: "waiting_demo",
    }
    if (existsSync(demoInput)) {
      const demo = prepareStandalone(demoInput, { rootDir: root, externalFiles: { [entry]: `./${item.slug}` } })
      writeFileSync(demoFile, demo.code)
      const errors = [component.code, demo.code].flatMap((code) => ts.transpileModule(code, {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext },
        reportDiagnostics: true,
      }).diagnostics ?? []).filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error)
      if (errors.length) throw new Error(errors.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")).join("; "))
      record.demoFile = demoFile
      record.dependencies = [...new Set([...component.dependencies, ...demo.dependencies])]
      record.sourceHash = createHash("sha256").update(component.code).update(demo.code).digest("hex")
      record.state = "prepared"
    }
    oldManifest[item.slug] = record
    console.log(JSON.stringify({ slug: item.slug, state: record.state, sourceFiles: component.sources.length }))
  } catch (error) {
    oldManifest[item.slug] = { slug: item.slug, state: "preparation_error", error: error.message }
    console.log(JSON.stringify(oldManifest[item.slug]))
  }
  writeFileSync(join(work, "package-manifest.json"), JSON.stringify(oldManifest, null, 2))
}
