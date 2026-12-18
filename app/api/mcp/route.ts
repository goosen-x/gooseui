import { createMcpHandler } from "@modelcontextprotocol/server"
import { createGooseUIServer } from "@/lib/mcp/server"

export const runtime = "nodejs"

const handler = createMcpHandler(createGooseUIServer, {
  maxRequestBodySize: 64 * 1024,
  maxSubscriptions: 0,
})

export async function POST(request: Request) {
  const origin = request.headers.get("origin")
  const local =
    process.env.NODE_ENV !== "production" &&
    origin === new URL(request.url).origin
  if (origin !== null && origin !== "https://gooseui.pro" && !local) {
    return new Response("Forbidden", { status: 403 })
  }
  return handler.fetch(request)
}

// The catalog is stateless. There is no standalone server event stream.
export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } })
}
