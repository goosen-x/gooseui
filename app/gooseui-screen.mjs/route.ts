import { readScreenCheck } from "@/lib/mcp/skill"

export const dynamic = "force-static"

export function GET() {
  return new Response(readScreenCheck(), {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Content-Disposition": 'attachment; filename="check-screen.mjs"',
    },
  })
}
