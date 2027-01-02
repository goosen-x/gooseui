// Run from the target app, passing its authored React files (not registry sources).
import { readFileSync, readdirSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import { join, resolve } from "node:path"

import { createHash } from "node:crypto"
import { parseArgs } from "node:util"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    inventory: { type: "boolean" },
    overrides: { type: "boolean" },
    review: { type: "string" },
    theme: { type: "string", multiple: true },
    exclude: { type: "string", multiple: true },
  },
})
const excluded = new Set((values.exclude ?? []).map((name) => resolve(name)))
function collect(path) {
  if (excluded.has(resolve(path))) return []
  if (!statSync(path).isDirectory()) return [path]
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    if (
      entry.name.startsWith(".") ||
      ["node_modules", "dist", "build", "out", "coverage"].includes(entry.name)
    )
      return []
    const child = join(path, entry.name)
    if (entry.isDirectory()) return collect(child)
    return entry.isFile() && /\.[jt]sx?$/.test(entry.name) ? [child] : []
  })
}
const files = [...new Set(positionals.flatMap(collect))].sort()
if (!files.length) {
  console.error(
    "Usage: node check-controls.mjs [--overrides] [--theme globals.css] [--inventory | --review controls.json] [--exclude components/ui] <files or directories...>",
  )
  process.exit(2)
}

const local = createRequire(resolve("package.json"))
const ts = local("typescript")
const elements = new Map(
  Object.entries({
    form: "form",
    summary: "details-accordion / collapsible",
    button: "button",
    dialog: "dialog",
    select: "select",
    option: "select",
    optgroup: "select",
    details: "details-accordion / collapsible",
    label: "field / label",
    textarea: "textarea",
    progress: "progress",
    input: "input",
  }),
)
const inputs = new Map(
  Object.entries({
    checkbox: "checkbox",
    radio: "radio",
    range: "slider / compare-slider",
    date: "date-picker / calendar",
    tel: "phone-input / input",
    search: "searchbar / input",
    file: "dropzone / input",
    submit: "button",
    reset: "button",
    button: "button",
  }),
)
const roles = new Map(
  Object.entries({
    button: "button",
    dialog: "dialog",
    alertdialog: "alert-dialog",
    checkbox: "checkbox",
    radio: "radio",
    switch: "switch",
    combobox: "combobox / select",
    listbox: "select / combobox",
    slider: "slider / compare-slider",
    tab: "tabs",
    tablist: "tabs",
    menu: "dropdown-menu / menubar",
    progressbar: "progress",
  }),
)

function literal(node) {
  if (node && ts.isJsxExpression(node)) node = node.expression
  return node && ts.isStringLiteralLike(node) ? node.text : undefined
}

function control(tag, props) {
  if (tag === "input" && props.get("type") === "hidden") return
  const role = roles.get(props.get("role"))
  if (role) return role
  if (tag === "input") return inputs.get(props.get("type")) ?? "input"
  if (elements.has(tag)) return elements.get(tag)
  if (tag === "a" && props.has("href")) return
  if (props.has("onClick") || props.has("onKeyDown"))
    return "button or matching control"
}

// Inventory interaction sites, including ordinary links and imported wrappers.
// Keep the review file local. It may contain application text and handler names.
const inventory = []
const reviewed = values.review
  ? JSON.parse(readFileSync(values.review, "utf8"))
  : null
if (values.review && !Array.isArray(reviewed))
  throw new Error("Expected an array of reviewed interactions")
const pending = new Map()
for (const item of reviewed ?? [])
  pending.set(item, (pending.get(item) ?? 0) + 1)
let findings = 0

function checkTheme(paths) {
  const text = paths
    .map((path) => readFileSync(path, "utf8"))
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "")
  const theme = [...text.matchAll(/@theme\s+(?:inline\s*)?\{([^}]*)\}/g)]
    .map((m) => m[1])
    .join("\n")
  const missing = []
  if (!/--radius\s*:\s*[^;}\s]/.test(text)) missing.push("--radius")
  for (const size of ["sm", "md", "lg", "xl"]) {
    const token = "--radius-" + size
    const declarations = [
      ...theme.matchAll(new RegExp(token + "\\s*:\\s*([^;}]+)", "g")),
    ]
    if (!declarations.at(-1)?.[1].replace(/\s/g, "").includes("var(--radius)"))
      missing.push(token)
  }
  if (missing.length) {
    console.error(
      paths.join(", ") +
        ": missing GooseUI radius bindings: " +
        missing.join(", ") +
        ". Connect @theme inline to --radius.",
    )
    findings++
  }
}
if (values.theme) checkTheme(values.theme)

function specialized(tag, props, label, action) {
  const target = props.get("href") ?? ""
  const isLink = tag === "a" || tag === "Link" || tag === "NavLink"
  const isButton = tag === "button" || tag === "Button" || props.has("onClick")
  if (!isLink && !isButton) return
  if (
    /(?:наверх|в начало страницы|вернуться к началу|(?:back|scroll|go) to (?:the )?top)/iu.test(
      label,
    ) ||
    (/^#(?:top|home|start|page-top|header)?$/i.test(target) &&
      /(?:↑|⇧|⬆|ArrowUp\b|ChevronUp\b)/u.test(label)) ||
    /\bscrollTo\s*\(\s*(?:0\s*,\s*0\s*\)|\{[^}]*\btop\s*:\s*0\b)/.test(action)
  )
    return "scroll-to-top"
  if (/\bclipboard\.writeText\s*\(/.test(action)) return "copy-button"
  if (/\bnavigator\.share\s*\(/.test(action)) return "share-buttons"
  if (
    props.has("aria-controls") &&
    /(?:открыть меню|open menu|<Menu\b)/i.test(label)
  )
    return "burger-button"
}

// Page-level controls are fixed in the registry. A container target is a
// separate use case, e.g. a scrollable demo. Descendant classes style children.
function placementProblem(node, props, pageScroll, overlay) {
  if (!pageScroll && !overlay) return
  if (pageScroll) {
    for (let el = node.parent; el; el = el.parent) {
      if (
        ts.isJsxElement(el) &&
        el.openingElement.tagName.getText() === "footer"
      )
        return "place the page scroll control outside the footer"
    }
  }
  const position = (props.get("className") ?? "")
    .split(/\s+/)
    .some(
      (token) =>
        !token.includes("[&") &&
        /(?:^|:)!?(?:static|absolute|relative|sticky|\[position:(?:static|absolute|relative|sticky)\])!?$/.test(
          token,
        ),
    )
  if (position) return "preserve fixed positioning"
  const style = node.attributes?.properties.find(
    (prop) => ts.isJsxAttribute(prop) && prop.name.getText() === "style",
  )?.initializer
  if (
    !style ||
    !ts.isJsxExpression(style) ||
    !style.expression ||
    !ts.isObjectLiteralExpression(style.expression)
  )
    return
  for (const prop of style.expression.properties) {
    if (
      ts.isPropertyAssignment(prop) &&
      (literal(prop.name) ?? prop.name.getText()) === "position" &&
      /^(static|absolute|relative|sticky)$/.test(
        literal(prop.initializer) ?? "",
      )
    )
      return "preserve fixed positioning"
  }
}

for (const file of files) {
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  )
  for (const diagnostic of source.parseDiagnostics) {
    const { line } = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0)
    console.error(
      `${file}:${line + 1} ${ts.flattenDiagnosticMessageText(diagnostic.messageText, " ")}`,
    )
    process.exitCode = 2
  }

  const handlers = new Map()
  const imports = new Map()
  const importedNames = new Map()
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name && statement.body)
      handlers.set(statement.name.text, statement.body.getText(source))
    if (ts.isVariableStatement(statement))
      for (const d of statement.declarationList.declarations) {
        if (
          d.initializer &&
          (ts.isArrowFunction(d.initializer) ||
            ts.isFunctionExpression(d.initializer))
        )
          handlers.set(d.name.getText(source), d.initializer.getText(source))
      }
    if (!ts.isImportDeclaration(statement)) continue
    const clause = statement.importClause
    const path = literal(statement.moduleSpecifier)
    if (clause?.name) imports.set(clause.name.text, path)
    const bindings = clause?.namedBindings
    if (bindings && ts.isNamespaceImport(bindings))
      imports.set(bindings.name.text, path)
    if (bindings && ts.isNamedImports(bindings)) {
      for (const binding of bindings.elements) {
        imports.set(binding.name.text, path)
        importedNames.set(
          binding.name.text,
          (binding.propertyName ?? binding.name).text,
        )
      }
    }
  }
  function visit(node) {
    let tag
    const props = new Map()
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      tag = node.tagName.getText(source)
      for (const attr of node.attributes.properties) {
        if (ts.isJsxAttribute(attr))
          props.set(attr.name.getText(source), literal(attr.initializer))
      }
    } else if (
      ts.isCallExpression(node) &&
      ["createElement", "React.createElement"].includes(
        node.expression.getText(source),
      )
    ) {
      tag = literal(node.arguments[0])
      const attributes = node.arguments[1]
      if (attributes && ts.isObjectLiteralExpression(attributes)) {
        for (const attr of attributes.properties) {
          if (ts.isPropertyAssignment(attr))
            props.set(
              literal(attr.name) ?? attr.name.getText(source),
              literal(attr.initializer),
            )
        }
      }
    }
    if (tag) {
      const jsx = ts.isJsxOpeningElement(node)
      const location = jsx ? node.parent : node
      const attrs = ts.isCallExpression(node)
        ? (node.arguments[1]?.getText(source) ?? "")
        : node.attributes.getText(source)
      const children = jsx
        ? location.children.map((child) => child.getText(source)).join(" ")
        : ts.isCallExpression(node)
          ? node.arguments
              .slice(2)
              .map((child) => child.getText(source))
              .join(" ")
          : ""
      const label = [
        props.get("aria-label"),
        props.get("title"),
        props.get("label"),
        children,
      ]
        .filter(Boolean)
        .join(" ")
      const plain = /^[a-z][a-z0-9-]*$/.test(tag)
      const callback = attrs.match(/\bonClick\s*=\s*\{\s*([\w$]+)\s*\}/)?.[1]
      const implementation = handlers.get(callback) ?? ""
      const match =
        specialized(tag, props, label, attrs + " " + implementation) ??
        (plain ? control(tag, props) : null)
      const [binding, member] = tag.split(".")
      const origin = imports.get(binding)
      const component = member ?? importedNames.get(binding) ?? tag
      const installed =
        origin && /(?:^|\/)(?:ui|@?gooseui)(?:\/|$)/.test(origin)
      // Surface styling even on nested slots with no event handlers.
      // Report prop names only. A spread can supply both styles and handlers.
      if (values.overrides && installed && !ts.isCallExpression(node)) {
        const overrides = []
        for (const attr of node.attributes.properties) {
          if (ts.isJsxSpreadAttribute(attr)) overrides.push("...props")
          else {
            const key = attr.name.getText(source)
            if (/(?:className|style)s?$/i.test(key)) overrides.push(key)
          }
        }
        if (overrides.length) {
          const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
          console.error(
            `${file}:${line + 1} <${tag}> — review ${overrides.join(", ")} against GooseUI defaults and explicit user approval`,
          )
          findings++
        }
      }
      const scrollToTop = /^ScrollToTop(?:Pill|Minimal|Text|Progress)?$/.test(
        component,
      )
      const issue = placementProblem(
        node,
        props,
        scrollToTop && !props.has("target"),
        installed && /^(?:DialogContent|SheetContent)$/.test(component),
      )
      if (issue) {
        const { line } = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        )
        console.error(`${file}:${line + 1} <${tag}> — ${issue} (${component})`)
        findings++
      }
      const interactive =
        scrollToTop ||
        match ||
        tag === "a" ||
        tag === "summary" ||
        tag === "NavLink" ||
        tag === "Link" ||
        tag === "Button" ||
        props.has("href") ||
        props.has("role") ||
        props.has("tabIndex") ||
        props.has("popoverTarget") ||
        [...props.keys()].some((key) => /^on[A-Z]/.test(key)) ||
        installed
      if (interactive) {
        // Bind review to behavior and origin. Do not copy entire JSX or form data into the ledger.
        const actions = []
        const config = []
        if (component !== tag && installed) config.push(component)
        if (ts.isCallExpression(node)) actions.push(attrs)
        else
          for (const attr of node.attributes.properties) {
            const key = ts.isJsxAttribute(attr) ? attr.name.getText(source) : ""
            if (
              ts.isJsxSpreadAttribute(attr) ||
              /^(?:on[A-Z]|href|role|aria-|asChild|target|type|label|title|action|popoverTarget)/.test(
                key,
              )
            )
              actions.push(attr.getText(source))
            else if (installed || scrollToTop) config.push(attr.getText(source))
          }
        const content = jsx
          ? location.children
              .map((child) =>
                ts.isJsxElement(child)
                  ? child.openingElement.tagName.getText(source)
                  : ts.isJsxSelfClosingElement(child)
                    ? child.tagName.getText(source)
                    : child.getText(source),
              )
              .join(" ")
          : children
        const signature = (actions.join(" ") + " " + content)
          .replace(/\s+/g, " ")
          .trim()
        // A valid import can still be broken by styling or a different prop.
        // Include props in the digest without printing values such as form data.
        const digest = createHash("sha256")
          .update(signature + " " + implementation)
          .update(config.length ? "\n" + config.join(" ") : "")
          .digest("hex")
          .slice(0, 12)
        const summary = [file, origin, tag, signature.slice(0, 70), digest]
          .filter(Boolean)
          .join(" | ")
        inventory.push(summary)
        if (reviewed) {
          const left = pending.get(summary) ?? 0
          if (left > 0) pending.set(summary, left - 1)
          else {
            const pos = source.getLineAndCharacterOfPosition(
              node.getStart(source),
            )
            console.error(
              file +
                ":" +
                (pos.line + 1) +
                " unreviewed interaction: " +
                summary.slice(0, 200),
            )
            findings++
          }
        }
      }
      if (match) {
        const { line, character } = source.getLineAndCharacterOfPosition(
          node.getStart(source),
        )
        console.error(
          `${file}:${line + 1}:${character + 1} <${tag}> — check GooseUI ${match}`,
        )
        findings++
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
}
if (reviewed) {
  for (const [item, count] of pending) {
    if (count > 0) {
      console.error("Removed or omitted interaction: " + item)
      findings++
    }
  }
}
if (values.inventory) console.log(JSON.stringify(inventory, null, 2))
else
  console.log(
    `Checked ${files.length} files, ${findings} control candidates. Verify imports and composite interactions separately.`,
  )
if (findings && !process.exitCode) process.exitCode = 1
