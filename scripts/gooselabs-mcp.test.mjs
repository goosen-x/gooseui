import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { createInterface } from "node:readline"
import test from "node:test"

const read = (path) => JSON.parse(readFileSync(path, "utf8"))

test("GooseUI MCP over stdio", { timeout: 15000 }, async (t) => {
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "scripts/gooselabs-mcp.ts"],
    {
      stdio: ["pipe", "pipe", "inherit"],
    },
  )
  t.after(() => child.kill())
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]()
  let id = 0
  function send(message) {
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...message }) + "\n")
  }
  async function request(method, params) {
    send({ id: ++id, method, params })
    for (;;) {
      const { value, done } = await lines.next()
      assert(!done, "MCP server closed stdout")
      const message = JSON.parse(value)
      if (message.id !== id) continue
      assert.equal(message.error, undefined)
      return message.result
    }
  }
  async function call(name, args) {
    const reply = await request("tools/call", { name, arguments: args })
    assert(!reply.isError, reply.content[0].text)
    return JSON.parse(reply.content[0].text)
  }

  const hello = await request("initialize", {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "gooseui-tests", version: "1.0.0" },
  })
  assert.equal(hello.serverInfo.name, "gooselabs")
  send({ method: "notifications/initialized" })
  const { tools } = await request("tools/list", {})
  assert.deepEqual(tools.map((tool) => tool.name).sort(), [
    "get_component",
    "get_install_command",
    "get_site_kit",
    "search_components",
  ])
  assert(tools.every((tool) => tool.annotations.readOnlyHint))

  const brief = "Сайт мастерской с выбором даты"
  const prompt = await request("prompts/get", {
    name: "build_site",
    arguments: { brief },
  })
  assert.equal(prompt.messages.at(-1).content.text, brief)
  assert.equal(
    prompt.messages[0].content.text,
    readFileSync("skills/gooseui/SKILL.md", "utf8").replace(
      /^---[\s\S]*?\n---\n/,
      "",
    ),
  )
  const kits = tools.find((t) => t.name === "get_site_kit").inputSchema
    .properties.task.enum
  assert(kits.includes("booking"))
  const published = new Set(
    read("public/r/registry.json").items.map((item) => item.name),
  )
  for (const task of kits) {
    const kit = await call("get_site_kit", { task, packageManager: "pnpm" })
    assert(kit.components.length > 0)
    assert(kit.components.every((component) => published.has(component.name)))
    assert.equal(
      kit.command,
      "pnpm dlx shadcn@latest add " +
        kit.components.map((item) => "@gooseui/" + item.name).join(" "),
    )
  }

  const search = (query) => call("search_components", { query })
  assert.equal((await search("календарь")).items[0].name, "calendar")
  assert.equal((await search("кнопка")).items[0].name, "button")
  assert.equal((await search("@gooseui/button")).items[0].name, "button")
  assert.equal(
    (await search("")).total,
    read("public/r/registry.json").items.length,
  )
  const select = await call("get_component", { name: "select", fileIndex: 1 })
  assert.equal(select.source, read("public/r/select.json").files[1].content)

  let source = ""
  let offset = 0
  do {
    const page = await call("get_component", { name: "search-panel", offset })
    source += page.source
    offset = page.nextOffset
  } while (offset !== null)
  assert.equal(source, read("public/r/search-panel.json").files[0].content)

  for (const [packageManager, runner] of Object.entries({
    npm: "npx",
    pnpm: "pnpm dlx",
    yarn: "yarn dlx",
    bun: "bunx --bun",
  })) {
    const { command } = await call("get_install_command", {
      names: ["button", "calendar", "button"],
      packageManager,
    })
    assert.equal(
      command,
      runner + " shadcn@latest add @gooseui/button @gooseui/calendar",
    )
  }

  const draft = read("registry.drafts.json").items[0]?.name
  for (const name of [
    draft ?? "unknown-item",
    "../package",
    "button && echo bad",
  ]) {
    for (const tool of ["get_component", "get_install_command"]) {
      const args = tool === "get_component" ? { name } : { names: [name] }
      const reply = await request("tools/call", { name: tool, arguments: args })
      assert.equal(reply.isError, true)
    }
  }
})
