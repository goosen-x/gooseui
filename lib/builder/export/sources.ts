import { existsSync, readFileSync, realpathSync } from "node:fs"
import { dirname, join, posix, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import { getVariant } from "../catalog"
import { checkFilePath, type ExportFile, rejectExport } from "./manifest"

// Next standalone runs in its traced application root. The local CLI can run
// from a different directory, so it resolves sources next to this module.
const root = process.env.NEXT_RUNTIME
  ? process.cwd()
  : resolve(dirname(fileURLToPath(import.meta.url)), "../../..")
const canonicalRoot = realpathSync(/* turbopackIgnore: true */ root)
function sourcePath(path: string) {
  checkFilePath(path)
  return join(/* turbopackIgnore: true */ root, path)
}
export function sourceBytes(path: string) {
  const file = sourcePath(path)
  if (!existsSync(/* turbopackIgnore: true */ file))
    rejectExport("missing_dependency", path)
  if (
    realpathSync(/* turbopackIgnore: true */ file) !==
    join(/* turbopackIgnore: true */ canonicalRoot, path)
  )
    rejectExport("unsafe_path", "source")
  return readFileSync(/* turbopackIgnore: true */ file)
}

function parse(path: string, code: string) {
  return ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true)
}
function isModule(
  node: ts.Statement,
): node is ts.ImportDeclaration | ts.ExportDeclaration {
  return ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
}
function specifier(node: ts.ImportDeclaration | ts.ExportDeclaration) {
  return node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)
    ? node.moduleSpecifier.text
    : undefined
}

// Specialize only the trusted renderers, never parse the project text as code.
// Preserve formatting, narrowing checks and the data-to-props adapters verbatim.
function projectRenderer(path: string, code: string, variants: Set<string>) {
  const file = parse(path, code)
  const categories = new Set<string | undefined>(
    [...variants].map((id) => getVariant(id)?.category),
  )
  const cuts: { from: number; to: number; replacement: string }[] = []
  function omit(node: ts.Node, replacement = "") {
    cuts.push({ from: node.getFullStart(), to: node.end, replacement })
  }
  const simple =
    path === "components/blocks/classic-header.tsx" && variants.has("header-01")
  function walk(node: ts.Node) {
    // The simple header shares a source file with older, unlisted examples.
    if (
      simple &&
      ts.isConditionalExpression(node) &&
      node.condition.getText(file) === "navigation" &&
      node.whenTrue.getText(file).includes("<NavigationMenu")
    ) {
      omit(node, " " + node.whenFalse.getText(file))
      return
    }
    if (
      simple &&
      ts.isJsxExpression(node) &&
      node.expression?.getText(file).startsWith("mega && services &&")
    ) {
      omit(node)
      return
    }
    if (ts.isIfStatement(node) && ts.isBinaryExpression(node.expression)) {
      const { left, operatorToken, right } = node.expression
      if (
        (left.getText(file) === "section.variant" ||
          (simple && left.getText(file) === "id")) &&
        operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
        ts.isStringLiteral(right) &&
        !variants.has(right.text)
      ) {
        omit(node)
        return
      }
    }
    if (ts.isCaseClause(node) && ts.isStringLiteral(node.expression)) {
      const test = node.parent.parent.expression.getText(file)
      const id = node.expression.text
      if (test === "category(section)" && !categories.has(id)) {
        omit(node)
        return
      }
      if (test === "block.id" && !variants.has(id)) {
        // A switch can share one body across a sequence of empty case labels.
        // Keep the body if an earlier, selected label falls through to it.
        const clauses = node.parent.clauses
        for (
          let i = clauses.indexOf(node) - 1;
          i >= 0 && node.statements.length;
          i--
        ) {
          const prev = clauses[i]
          if (!ts.isCaseClause(prev) || prev.statements.length) break
          if (
            ts.isStringLiteral(prev.expression) &&
            variants.has(prev.expression.text)
          ) {
            cuts.push({
              from: node.getFullStart(),
              to: node.statements[0].getFullStart(),
              replacement: "",
            })
            return
          }
        }
        // Keep the narrowing guards before the shared header props.
        omit(
          node,
          id === "header-14" || id === "header-20"
            ? '\n    case "' + id + '": return null'
            : "",
        )
        return
      }
    }
    if (
      ts.isSatisfiesExpression(node) &&
      path === "lib/blocks/header-props.ts"
    ) {
      // The repo checks these types. Do not ship a second header just for its type.
      cuts.push({ from: node.expression.end, to: node.end, replacement: "" })
      return
    }
    ts.forEachChild(node, walk)
  }
  walk(file)
  if (
    path === "components/blocks/header-renderer.tsx" &&
    (variants.has("header-14") || variants.has("header-20"))
  ) {
    const fn = file.statements.find(ts.isFunctionDeclaration)
    if (!fn?.body) rejectExport("invalid_template", path)
    const first = fn.body.statements.find(ts.isSwitchStatement)
    if (!first) rejectExport("invalid_template", path)
    return trimImports(
      path,
      applyCuts(
        code.slice(0, first.end),
        cuts.filter((c) => c.to <= first.end),
      ) + "\n}\n",
      variants,
    )
  }
  return trimImports(path, applyCuts(code, cuts), variants)
}

function applyCuts(
  code: string,
  cuts: { from: number; to: number; replacement: string }[],
) {
  for (const cut of cuts.sort((a, b) => b.from - a.from))
    code = code.slice(0, cut.from) + cut.replacement + code.slice(cut.to)
  return code
}

function trimImports(path: string, code: string, variants: Set<string>) {
  const file = parse(path, code)
  const used = new Set<string>()
  function collect(node: ts.Node) {
    if (ts.isIdentifier(node)) used.add(node.text)
    ts.forEachChild(node, collect)
  }
  for (const node of file.statements)
    if (!ts.isImportDeclaration(node)) collect(node)
  const cuts = []
  for (const stmt of file.statements) {
    if (!ts.isImportDeclaration(stmt)) continue
    const clause = stmt.importClause
    const names = clause?.namedBindings
    const skippedStyle =
      specifier(stmt)?.endsWith("/hero-split.css") && !variants.has("hero-02")
    if (
      skippedStyle ||
      (names &&
        ts.isNamedImports(names) &&
        !clause?.name &&
        names.elements.every((i) => !used.has(i.name.text)))
    )
      cuts.push({ from: stmt.getFullStart(), to: stmt.end, replacement: "" })
  }
  return applyCuts(code, cuts).trimStart()
}

function localModule(
  path: string,
  name: string,
  exists: (p: string) => boolean,
) {
  const base = name.startsWith("@/")
    ? name.slice(2)
    : posix.join(posix.dirname(path), name)
  checkFilePath(base)
  if (
    !/^(components\/(builder|blocks|ui)\/|registry\/gooseui\/(blocks|ui|hooks|lib)\/|lib\/(blocks\/|builder\/|utils$|slot$)|hooks\/)/.test(
      base,
    )
  )
    rejectExport("invalid_dependency", path)
  const options = base.endsWith(".css")
    ? [base]
    : [base + ".tsx", base + ".ts", base + "/index.ts", base + "/index.tsx"]
  const found = options.find(exists)
  if (!found) rejectExport("missing_dependency", base)
  return found
}

const adapters = new Set([
  "components/builder/site-renderer.tsx",
  "components/blocks/header-renderer.tsx",
  "components/blocks/classic-header.tsx",
  "lib/blocks/header-props.ts",
])
export function sources(variants: Set<string>) {
  const files = new Map<string, ExportFile>()
  const packages = new Set([
    "next",
    "react",
    "react-dom",
    "next-themes",
    "tw-animate-css",
  ])
  function add(path: string) {
    if (files.has(path)) return
    const source = sourceBytes(path).toString("utf8")
    const content = adapters.has(path)
      ? projectRenderer(path, source, variants)
      : source
    files.set(path, { path, content })
    if (path.endsWith(".css")) return
    for (const node of parse(path, content).statements) {
      if (!isModule(node)) continue
      const name = specifier(node)
      if (!name) continue
      if (name.startsWith(".") || name.startsWith("@/")) {
        add(
          localModule(path, name, (p) =>
            existsSync(/* turbopackIgnore: true */ sourcePath(p)),
          ),
        )
      } else {
        const [scope, sub] = name.split("/")
        packages.add(name.startsWith("@") ? scope + "/" + sub : scope)
      }
    }
  }
  add("components/builder/site-renderer.tsx")
  add("lib/builder/validate.ts")
  return { files: [...files.values()], packages }
}
