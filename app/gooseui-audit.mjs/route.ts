import { readControlAudit } from "@/lib/mcp/skill"

export const dynamic = "force-static"

export function GET() {
  return new Response(readControlAudit(), {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Content-Disposition": 'attachment; filename="check-controls.mjs"',
    },
  })
}
