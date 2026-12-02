import { readFileSync } from "node:fs"
import { join } from "node:path"

export const dynamic = "force-static"

// Инструкция для ИИ-агентов: «Set up GooseUI by following https://gooseui.pro/setup.md».
// Текст лежит в lib/agent-setup.md; меняйте его там.
export function GET() {
  const body = readFileSync(join(process.cwd(), "lib/agent-setup.md"), "utf8")
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}
