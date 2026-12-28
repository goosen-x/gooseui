import { ProjectError, type SiteDocument } from "@/lib/builder/document"
import { buildExport, buildZip } from "@/lib/builder/export/generate.server"
import { maxInput } from "@/lib/builder/export/manifest"
import { BUILDER_ENABLED } from "@/lib/config/features"

export const runtime = "nodejs"
const headers = { "Cache-Control": "private, no-store" }
function failure(status: number, code: string) {
  return Response.json({ code }, { headers, status })
}

export async function POST(request: Request) {
  if (!BUILDER_ENABLED) return failure(404, "not_found")
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return failure(415, "json_required")
  if (Number(request.headers.get("content-length")) > maxInput)
    return failure(413, "too_large")
  const reader = request.body?.getReader()
  if (!reader) return failure(400, "invalid_json")
  let input: SiteDocument
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true })
    let bytes = 0,
      text = ""
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > maxInput) {
        await reader.cancel()
        return failure(413, "too_large")
      }
      text += decoder.decode(value, { stream: true })
    }
    input = JSON.parse(text + decoder.decode())
  } catch {
    return failure(400, "invalid_json")
  }
  try {
    const zip = buildZip(buildExport(input, "local"))
    return new Response(new Uint8Array(zip), {
      headers: {
        ...headers,
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="gooseui-next.zip"',
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    if (error instanceof ProjectError) {
      const code = error.issues[0]?.code ?? "invalid_project"
      return failure(code === "too_large" ? 413 : 422, code)
    }
    return failure(500, "export_failed")
  }
}
