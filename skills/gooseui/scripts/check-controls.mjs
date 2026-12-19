// Run from the target app, passing its authored React files (not registry sources).
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"

const files = process.argv.slice(2)
if (!files.length) {
  console.error(
    "Usage: node check-controls.mjs <page.tsx> [other React files...]",
  )
  process.exit(2)
}

const local = createRequire(resolve("package.json"))
const ts = local("typescript")
const elements = new Map(
  Object.entries({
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

let findings = 0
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
    if (tag && /^[a-z][a-z0-9-]*$/.test(tag)) {
      const match = control(tag, props)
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
console.log(
  `Checked ${files.length} files, ${findings} control candidates. Verify imports and composite interactions separately.`,
)
if (findings && !process.exitCode) process.exitCode = 1
