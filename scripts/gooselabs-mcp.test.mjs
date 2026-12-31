import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { createInterface } from "node:readline"
import test from "node:test"
import "./gooseui-controls.test.mjs"
import "./gooseui-screen.test.mjs"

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
    "check_screen",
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
    assert(
      kit.componentPolicy && hello.instructions.includes(kit.componentPolicy),
    )
    if (task === "booking") {
      const names = kit.components.map(({ name }) => name)
      for (const required of [
        "select",
        "field",
        "booking-calendar",
        "button",
      ]) {
        assert(names.includes(required), required)
      }
    }
    assert(kit.components.length > 0)
    assert(kit.components.every((component) => published.has(component.name)))
    assert.equal(
      kit.command,
      "pnpm dlx shadcn@latest add " +
        kit.components.map((item) => "@gooseui/" + item.name).join(" "),
    )
  }

  // All scenarios go through MCP so the schema, command and data agree.
  const scenarios = [
    [
      "booking",
      "Сделай современный сайт стоматологии с выбором даты, записью на приём и галереей работ.",
      ["select", "booking-calendar", "field", "form", "image-viewer"],
      [
        "dialog",
        "phone-input",
        "compare-slider",
        "details-accordion",
        "add-to-calendar",
      ],
    ],
    [
      "store",
      "Интернет-магазин с поиском, фильтрами, вариантами товаров и корзиной",
      ["searchbar", "select", "option-picker", "sheet"],
    ],
    [
      "booking",
      "Restaurant. Book a table with a party size, phone, opening hours and add to calendar",
      [
        "booking-calendar",
        "select",
        "phone-input",
        "weekly-hours",
        "add-to-calendar",
      ],
    ],
    [
      "portfolio",
      "Портфолио фотографа, галерея до и после, запись на съёмку и FAQ",
      [
        "image-viewer",
        "compare-slider",
        "booking-calendar",
        "details-accordion",
      ],
    ],
    [
      "dashboard",
      "SaaS dashboard with sidebar, charts and a searchable data table",
      ["sidebar", "chart", "data-table"],
    ],
    [
      "dashboard",
      "Личный пульт: статусы серверов, лимиты, свежесть данных и предупреждения",
      ["badge", "progress", "relative-time", "alert", "data-table"],
    ],
    [
      "booking",
      "Стоматология с записью в модальном окне, формой, телефоном, до/после, галереей, FAQ и добавлением в календарь",
      [
        "dialog",
        "select",
        "phone-input",
        "form",
        "compare-slider",
        "image-viewer",
        "details-accordion",
        "add-to-calendar",
      ],
    ],
  ]
  for (const [task, brief, expected, optional = []] of scenarios) {
    const kit = await call("get_site_kit", { brief, packageManager: "pnpm" })
    assert.equal(kit.task, task, brief)
    const names = kit.components.map((item) => item.name)
    const suggestions = kit.suggestions.map((item) => item.name)
    for (const name of expected)
      assert(names.includes(name), brief + " / " + name)
    for (const name of optional)
      assert(suggestions.includes(name), brief + " / " + name)
    const all = [...names, ...suggestions]
    assert.equal(new Set(all).size, all.length)
    assert(all.every((name) => published.has(name)))
    assert.equal(
      kit.command,
      "pnpm dlx shadcn@latest add " +
        names.map((name) => "@gooseui/" + name).join(" "),
    )
    if (task === "booking") assert(!names.includes("date-picker"))
    if (brief.startsWith("Restaurant")) assert(!names.includes("data-table"))
  }
  const advice = await call("check_screen", {
    findings: ["columns-cut", "raw-error"],
    language: "ru",
    packageManager: "pnpm",
  })
  assert.deepEqual(
    advice.findings.map((finding) => finding.id).sort(),
    ["columns-cut", "raw-error"],
  )
  assert.match(advice.findings[0].title, /[а-я]/)
  assert(advice.findings.every((f) => f.components.every((c) => c.docs)))
  assert(advice.install.startsWith("pnpm dlx shadcn@latest add @gooseui/"))
  assert(!advice.source && advice.command.includes("check-screen.mjs"))
  const checker = await call("check_screen", { includeSource: true })
  assert(checker.source.includes("export const rules"))
  assert.equal(checker.install, null)
  const strange = await request("tools/call", {
    name: "check_screen",
    arguments: { findings: ["no-such-finding"] },
  })
  assert(strange.isError)

  const pinned = await call("get_site_kit", {
    task: "portfolio",
    brief:
      "Clinic appointment form without phone or FAQ, use @gooseui/carousel and @gooseui/unknown-item",
    packageManager: "yarn",
  })
  assert.equal(pinned.task, "portfolio")
  assert(pinned.command.startsWith("yarn dlx shadcn@latest add "))
  assert(pinned.command.includes("@gooseui/carousel"))
  assert(pinned.command.includes("@gooseui/field"))
  assert(!JSON.stringify(pinned).includes("unknown-item"))
  assert(
    ![...pinned.components, ...pinned.suggestions].some((item) =>
      ["phone-input", "details-accordion"].includes(item.name),
    ),
  )
  const followup = await call("get_site_kit", {
    task: "store",
    interactions: [
      "Наверх",
      "back to top",
      "Мобильное меню",
      "Скопировать адрес",
      "Другое действие",
    ],
    includeAudit: true,
  })
  assert.equal(
    followup.audit.source,
    readFileSync("skills/gooseui/scripts/check-controls.mjs", "utf8"),
  )
  assert(followup.theme.scrollToTop.includes("fixed"))
  assert(followup.theme.closeButton.includes("circular"))
  assert(followup.theme.controlRow.includes("--control-height"))
  assert(followup.theme.tailwind.includes("--radius-lg: var(--radius)"))
  assert.deepEqual(
    followup.review.map((r) => r.candidates[0]?.name),
    [
      "scroll-to-top",
      "scroll-to-top",
      "burger-button",
      "copy-button",
      undefined,
    ],
  )
  assert.equal(followup.review.at(-1).next, "search_components")
  assert(!followup.command.includes("scroll-to-top"))
  const footer = await call("get_site_kit", {
    brief: "Магазин с кнопкой наверх",
  })
  assert(footer.command.includes("@gooseui/scroll-to-top"))
  assert(!footer.audit.source)
  const noFAQ = await call("get_site_kit", {
    task: "product",
    brief: "Лендинг без FAQ, с галереей",
  })
  assert(!noFAQ.command.includes("details-accordion"))
  assert(noFAQ.command.includes("image-viewer"))
  for (const args of [{}, { brief: "   " }, { brief: "x".repeat(8001) }]) {
    const reply = await request("tools/call", {
      name: "get_site_kit",
      arguments: args,
    })
    assert.equal(reply.isError, true)
  }

  const search = (query) => call("search_components", { query })
  // Words of a working screen, in the forms people use
  for (const [word, name] of [
    ["бейдж", "badge"],
    ["статусы", "badge"],
    ["предупреждения", "alert"],
    ["лимиты", "progress"],
    ["квота", "gauge"],
    ["свежесть", "relative-time"],
    ["показатели", "stat-counter"],
    ["подсказки", "tooltip"],
    ["оглавление", "toc-scrollspy"],
    ["загрузка", "skeleton"],
    ["dashboard", "data-table"],
  ]) {
    const names = (await search(word)).items.map((item) => item.name)
    assert(names.includes(name), `${word}: ${names}`)
  }
  assert.equal((await search("бейдж")).items[0].name, "badge")
  assert.equal((await search("календарь")).items[0].name, "calendar")
  assert.equal((await search("кнопка")).items[0].name, "button")
  assert.equal((await search("@gooseui/button")).items[0].name, "button")
  assert.equal(
    (await search("")).total,
    read("public/r/registry.json").items.length,
  )
  // Check both installable versions through the public MCP tools.
  for (const variant of published) {
    if (!variant.endsWith("-css")) continue
    const base = variant.slice(0, -4)
    for (const name of [base, variant]) {
      const match = (await search("@gooseui/" + name)).items.find((item) => item.name === name)
      assert(match, "Missing from MCP search: " + name)
      if (name === base) assert(match.docs?.endsWith("/docs/components/" + base), name)
      const entry = read("public/r/" + name + ".json")
      const index = name === base ? 0 : entry.files.findIndex((f) => f.path.endsWith(".module.css"))
      assert(index >= 0, name)
      const { source } = await call("get_component", { name, fileIndex: index })
      assert(source && entry.files[index].content.startsWith(source), "MCP source mismatch: " + name)
      const { command } = await call("get_install_command", { names: [name] })
      assert.equal(command, "npx shadcn@latest add @gooseui/" + name)
    }
  }

  const select = await call("get_component", { name: "select", fileIndex: 1 })
  assert.match(select.behaviorPolicy, /unmodified component/)
  assert(hello.instructions.includes(select.behaviorPolicy))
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
