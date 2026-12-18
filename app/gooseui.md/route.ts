import { readGooseUISkill } from "@/lib/mcp/skill"

export const dynamic = "force-static"

export function GET() {
  return new Response(readGooseUISkill(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}
