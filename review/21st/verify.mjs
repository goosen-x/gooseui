import { readFileSync, writeFileSync } from "node:fs"
import { resolve, join } from "node:path"
import ts from "typescript"

const root = process.cwd()
const work = "/tmp/goose-21st-audit"
const manifest = JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8"))
const ready = Object.values(manifest).filter((entry) => entry.state === "prepared")
ready.push(
  { slug: "animated-timer", componentFile: join(work, "rejected-demos/animated-timer.tsx"), demoFile: join(work, "rejected-demos/animated-timer-demo.tsx") },
  { slug: "custom-toast", componentFile: join(work, "rejected-demos/toast.tsx"), demoFile: join(work, "rejected-demos/toast-demo.tsx") },
)
const files = ready.flatMap((entry) => [entry.componentFile, entry.demoFile])
const program = ts.createProgram(files, {
  target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.ReactJSX,
  strict: true, skipLibCheck: true, noEmit: true,
  esModuleInterop: true, allowSyntheticDefaultImports: true,
  allowUmdGlobalAccess: true, baseUrl: root,
  paths: {
    react: [resolve(root, "node_modules/@types/react/index.d.ts")],
    "react/*": [resolve(root, "node_modules/@types/react/*")],
    "react-dom": [resolve(root, "node_modules/@types/react-dom/index.d.ts")],
    "react-dom/*": [resolve(root, "node_modules/@types/react-dom/*")],
    "*": [resolve(root, "node_modules/*")],
  },
  typeRoots: [resolve(root, "node_modules/@types")],
})
const diagnostics = ts.getPreEmitDiagnostics(program).filter((entry) => entry.category === ts.DiagnosticCategory.Error)
const result = {}
for (const entry of ready) {
  const errors = diagnostics.filter((diagnostic) => diagnostic.file && [entry.componentFile, entry.demoFile].includes(diagnostic.file.fileName)).map((diagnostic) => {
    const position = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start ?? 0)
    return { file: diagnostic.file.fileName, line: position.line + 1, code: diagnostic.code, message: ts.flattenDiagnosticMessageText(diagnostic.messageText, " ") }
  })
  result[entry.slug] = { sourceHash: entry.sourceHash ?? null, passed: errors.length === 0, errors }
}
const globalErrors = diagnostics.filter((diagnostic) => !diagnostic.file).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " "))
writeFileSync(join(work, "package-verification.json"), JSON.stringify({ checked: ready.length, globalErrors, packages: result }, null, 2))
const failed = Object.entries(result).filter(([, entry]) => !entry.passed)
console.log(JSON.stringify({ checked: ready.length, passed: ready.length - failed.length, failed: failed.map(([slug, entry]) => ({ slug, errors: entry.errors })), globalErrors }, null, 2))
if (failed.length || globalErrors.length) process.exitCode = 1
