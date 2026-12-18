import { existsSync, readFileSync } from "node:fs"
import { dirname, extname, resolve, basename } from "node:path"
import ts from "typescript"

const localSpecifier = (value) => value.startsWith(".") || value.startsWith("@/")

function resolveLocal(specifier, importer, rootDir) {
  const stem = specifier.startsWith("@/")
    ? resolve(rootDir, specifier.slice(2))
    : resolve(dirname(importer), specifier)
  const candidates = [stem, `${stem}.tsx`, `${stem}.ts`, `${stem}.jsx`, `${stem}.js`, `${stem}/index.tsx`, `${stem}/index.ts`]
  const found = candidates.find((candidate) => existsSync(candidate) && extname(candidate))
  if (!found) throw new Error(`Cannot resolve local import ${specifier} in ${importer}`)
  if (!/\.[jt]sx?$/.test(found)) throw new Error(`Unsupported local dependency ${found}`)
  return found
}

function bindingIdentifiers(name) {
  if (ts.isIdentifier(name)) return [name]
  if (ts.isObjectBindingPattern(name) || ts.isArrayBindingPattern(name)) {
    return name.elements.flatMap((element) => ts.isBindingElement(element) ? bindingIdentifiers(element.name) : [])
  }
  return []
}

function declarations(source) {
  return source.statements.flatMap((statement) => {
    if (ts.isVariableStatement(statement)) return statement.declarationList.declarations.flatMap((declaration) => bindingIdentifiers(declaration.name))
    return statement.name && ts.isIdentifier(statement.name) ? [statement.name] : []
  })
}

/** Inline project-local modules while keeping readable source and public names. */
export function prepareStandalone(entryFile, options = {}) {
  const rootDir = resolve(options.rootDir ?? process.cwd())
  const entry = resolve(entryFile)
  const externalFiles = new Map(Object.entries(options.externalFiles ?? {}).map(([file, specifier]) => [resolve(file), specifier]))
  const modules = new Map()
  const order = []
  const active = new Set()
  function visit(file) {
    if (modules.has(file)) return
    // ES modules permit cycles through prop types and deferred function calls.
    // Keep their depth-first evaluation order, visiting each source only once.
    if (active.has(file)) return
    active.add(file)
    const text = readFileSync(file, "utf8")
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
    for (const statement of source.statements) {
      if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamespaceExport(statement.exportClause)) {
        throw new Error(`Namespace re-exports require separate packaging: ${file}`)
      }
      if ((ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) && statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)) {
        const specifier = statement.moduleSpecifier.text
        if (localSpecifier(specifier)) {
          const dependency = resolveLocal(specifier, file, rootDir)
          if (!externalFiles.has(dependency)) visit(dependency)
        }
      }
    }
    active.delete(file)
    modules.set(file, source)
    order.push(file)
  }
  visit(entry)
  const compilerOptions = {
    target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler, jsx: ts.JsxEmit.Preserve,
    baseUrl: rootDir, paths: { "@/*": ["./*"] },
    allowJs: true, skipLibCheck: true, noEmit: true,
  }
  const program = ts.createProgram([...modules.keys()], compilerOptions)
  const checker = program.getTypeChecker()
  const sources = new Map(order.map((file) => [file, program.getSourceFile(file)]))
  const symbols = new Map()
  const usedNames = new Set()
  const importGroups = new Map()
  const imported = new Map()
  const dependencies = new Set()
  const unique = (preferred) => {
    let name = preferred, count = 2
    while (usedNames.has(name)) name = `${preferred}${count++}`
    usedNames.add(name)
    return name
  }
  // Reserve entry names first so dependencies never rename the public API.
  for (const file of [entry, ...order.filter((file) => file !== entry)]) {
    const prefix = basename(file).replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_$]/g, "_")
    for (const identifier of declarations(sources.get(file))) {
      const symbol = checker.getSymbolAtLocation(identifier)
      if (!symbol) continue
      const preferred = usedNames.has(identifier.text) ? `${prefix}_${identifier.text}` : identifier.text
      symbols.set(symbol, unique(preferred))
    }
  }
  for (const file of order) {
    for (const statement of sources.get(file).statements) {
      if (!ts.isImportDeclaration(statement)) continue
      let specifier = statement.moduleSpecifier.text
      if (localSpecifier(specifier)) {
        const dependency = resolveLocal(specifier, file, rootDir)
        if (!externalFiles.has(dependency)) continue
        specifier = externalFiles.get(dependency)
      }
      dependencies.add(specifier)
      const clause = statement.importClause
      if (!clause) {
        importGroups.set(`side:${specifier}`, { specifier, sideEffect: true })
        continue
      }
      const bindings = []
      if (clause.name) bindings.push({ node: clause.name, kind: "default", imported: "default", typeOnly: clause.isTypeOnly })
      if (clause.namedBindings && ts.isNamespaceImport(clause.namedBindings)) bindings.push({ node: clause.namedBindings.name, kind: "namespace", imported: "*", typeOnly: clause.isTypeOnly })
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const binding of clause.namedBindings.elements) bindings.push({ node: binding.name, kind: "named", imported: binding.propertyName?.text ?? binding.name.text, typeOnly: clause.isTypeOnly || binding.isTypeOnly })
      }
      for (const binding of bindings) {
        const key = `${specifier}:${binding.kind}:${binding.imported}`
        let record = imported.get(key)
        if (!record) {
          record = { ...binding, specifier, local: unique(binding.node.text) }
          imported.set(key, record)
        } else if (!binding.typeOnly) record.typeOnly = false
        const symbol = checker.getSymbolAtLocation(binding.node)
        if (symbol) symbols.set(symbol, record.local)
      }
    }
  }
  function nameFor(identifier) {
    const symbol = checker.getSymbolAtLocation(identifier)
    if (!symbol) return identifier.text
    if (symbols.has(symbol)) return symbols.get(symbol)
    if (symbol.flags & ts.SymbolFlags.Alias) {
      const target = checker.getAliasedSymbol(symbol)
      if (symbols.has(target)) return symbols.get(target)
    }
    return identifier.text
  }
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed })
  const pieces = []
  for (const file of order) {
    const source = sources.get(file)
    const transform = (context) => {
      const factory = context.factory
      const rename = (identifier) => factory.createIdentifier(nameFor(identifier))
      function visitor(node) {
        if (ts.isImportDeclaration(node)) return undefined
        if (ts.isExportDeclaration(node)) {
          if (file !== entry) return undefined
          let moduleSpecifier = node.moduleSpecifier
          if (moduleSpecifier && localSpecifier(moduleSpecifier.text)) {
            const dependency = resolveLocal(moduleSpecifier.text, file, rootDir)
            if (externalFiles.has(dependency)) moduleSpecifier = factory.createStringLiteral(externalFiles.get(dependency))
            else moduleSpecifier = undefined
          }
          if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
            if (node.moduleSpecifier && !moduleSpecifier) {
              const target = checker.getSymbolAtLocation(node.moduleSpecifier)
              const elements = checker.getExportsOfModule(target).filter((symbol) => symbol.name !== "default").map((symbol) => {
                const resolved = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
                return factory.createExportSpecifier(false, factory.createIdentifier(symbols.get(resolved) ?? symbol.name), factory.createIdentifier(symbol.name))
              })
              return factory.updateExportDeclaration(node, node.modifiers, node.isTypeOnly, factory.createNamedExports(elements), undefined, node.attributes)
            }
            return node
          }
          return factory.updateExportDeclaration(node, node.modifiers, node.isTypeOnly,
            factory.updateNamedExports(node.exportClause, node.exportClause.elements.map((element) => {
              const original = element.propertyName ?? element.name
              return factory.updateExportSpecifier(element, element.isTypeOnly, rename(original), element.name)
            })), moduleSpecifier, node.attributes)
        }
        if (ts.isExpressionStatement(node) && ts.isStringLiteral(node.expression) && /^(use client|use server)$/.test(node.expression.text)) return undefined
        if (ts.isShorthandPropertyAssignment(node)) {
          const valueSymbol = checker.getShorthandAssignmentValueSymbol(node)
          const target = valueSymbol && (valueSymbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(valueSymbol) : valueSymbol)
          const name = valueSymbol && (symbols.get(valueSymbol) ?? symbols.get(target))
          if (name && name !== node.name.text) return factory.createPropertyAssignment(node.name, factory.createIdentifier(name))
        }
        if (ts.isBindingElement(node) && !node.propertyName && ts.isIdentifier(node.name) && nameFor(node.name) !== node.name.text) {
          return factory.updateBindingElement(node, node.dotDotDotToken, node.name, rename(node.name), ts.visitNode(node.initializer, visitor))
        }
        // Property keys are not local-variable references.
        if (ts.isPropertyAssignment(node)) {
          const name = ts.isComputedPropertyName(node.name)
            ? factory.updateComputedPropertyName(node.name, ts.visitNode(node.name.expression, visitor))
            : node.name
          return factory.updatePropertyAssignment(node, name, ts.visitNode(node.initializer, visitor))
        }
        if (ts.isPropertyAccessExpression(node)) return factory.updatePropertyAccessExpression(node, ts.visitNode(node.expression, visitor), node.name)
        if (ts.isIdentifier(node)) return rename(node)
        let visited = ts.visitEachChild(node, visitor, context)
        if (file !== entry && visited.modifiers) {
          const modifiers = visited.modifiers.filter((modifier) => modifier.kind !== ts.SyntaxKind.ExportKeyword && modifier.kind !== ts.SyntaxKind.DefaultKeyword)
          visited = factory.replaceModifiers(visited, modifiers)
        }
        return visited
      }
      return (root) => ts.visitNode(root, visitor)
    }
    const transformed = ts.transform(source, [transform])
    pieces.push(`// ${file === entry ? basename(file) : file.replace(`${rootDir}/`, "")}\n${printer.printFile(transformed.transformed[0])}`)
    transformed.dispose()
  }
  const imports = [...importGroups.values()].map((record) => `import ${JSON.stringify(record.specifier)};`)
  for (const record of imported.values()) {
    const type = record.typeOnly ? "type " : ""
    if (record.kind === "namespace") imports.push(`import ${type}* as ${record.local} from ${JSON.stringify(record.specifier)};`)
    else if (record.kind === "default") imports.push(`import ${type}${record.local} from ${JSON.stringify(record.specifier)};`)
    else imports.push(`import ${type}{ ${record.imported}${record.local === record.imported ? "" : ` as ${record.local}`} } from ${JSON.stringify(record.specifier)};`)
  }
  const client = order.some((file) => /^\s*["']use client["']/.test(readFileSync(file, "utf8")))
  const code = `${client ? '"use client";\n\n' : ""}${imports.join("\n")}\n\n${pieces.join("\n\n")}\n`
  return { code, sources: order, dependencies: [...dependencies].filter((specifier) => !specifier.startsWith(".")) }
}
