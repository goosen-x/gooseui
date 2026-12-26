import assert from "node:assert/strict"

const base = new URL(process.argv[2] || "https://gooseui.pro")
const endpoint = new URL("/api/mcp", base)
const headers = {
  accept: "application/json, text/event-stream",
  "content-type": "application/json",
}

let id = 0
async function request(method, params) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  })
  assert.equal(response.status, 200, method)
  const raw = await response.text()
  const data = raw.split(/\r?\n/).find((line) => line.startsWith("data:"))
  const message = JSON.parse(data ? data.slice(5) : raw)
  assert.equal(message.id, id)
  assert(!message.error && !message.result.isError, method)
  return message.result
}

const hello = await request("initialize", {
  protocolVersion: "2025-11-25",
  capabilities: {},
  clientInfo: { name: "gooseui-release", version: "1.0.0" },
})
assert.equal(hello.serverInfo.name, "gooselabs")
const { tools } = await request("tools/list", {})
assert(tools.some((tool) => tool.name === "get_site_kit"))
const kitReply = await request("tools/call", {
  name: "get_site_kit",
  arguments: {
    brief: "Стоматология с записью на приём, галереей до и после и FAQ",
    packageManager: "pnpm",
    interactions: ["Наверх", "Поделиться"],
    includeAudit: true,
  },
})
const kit = JSON.parse(kitReply.content[0].text)
assert.equal(kit.task, "booking")
assert.deepEqual(
  kit.review.map((row) => row.candidates[0]?.name),
  ["scroll-to-top", "share-buttons"],
)
const audit = await fetch(new URL("/gooseui-audit.mjs", base), {
  signal: AbortSignal.timeout(15000),
})
assert.equal(audit.status, 200)
assert.equal(await audit.text(), kit.audit.source)
const screen = await fetch(new URL("/gooseui-screen.mjs", base), {
  signal: AbortSignal.timeout(15000),
})
assert.equal(screen.status, 200)
const checker = await request("tools/call", {
  name: "check_screen",
  arguments: { includeSource: true },
})
assert.equal(await screen.text(), JSON.parse(checker.content[0].text).source)
for (const name of [
  "booking-calendar",
  "select",
  "image-viewer",
  "compare-slider",
  "details-accordion",
]) {
  assert(
    kit.components.some((item) => item.name === name),
    name,
  )
}
const source = await request("tools/call", {
  name: "get_component",
  arguments: { name: "button" },
})
assert(JSON.parse(source.content[0].text).source.includes("Button"))
const brief = "A bookstore with a pickup basket"
const prompt = await request("prompts/get", {
  name: "build_site",
  arguments: { brief },
})
const skill = await fetch(new URL("/gooseui.md", base), {
  signal: AbortSignal.timeout(15000),
})
assert.equal(skill.status, 200)
const content = await skill.text()
assert(content.startsWith("---\nname: gooseui\n"))
assert.equal(
  prompt.messages[0].content.text,
  content.replace(/^---[\s\S]*?\n---\n/, ""),
)
assert.equal(prompt.messages.at(-1).content.text, brief)
console.log(
  `Verified ${tools.length} MCP tools, Button source and build_site on ${base.origin}`,
)
