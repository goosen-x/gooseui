import { randomUUID } from "node:crypto"
import { readFile, rename, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { docsNavigation } from "@/lib/config/docs-navigation"
import draftRegistry from "@/registry.drafts.json"
import registry from "@/registry.json"

const registryItems = [
  ...registry.items,
  ...draftRegistry.items.filter((item) => item.type === "registry:block"),
]

export async function GET() {
  if (process.env.NODE_ENV !== "development")
    return new NextResponse(null, { status: 404 })
  const read = async (file: string, fallback: unknown) => {
    try {
      return JSON.parse(
        await readFile(path.join(process.cwd(), "review", file), "utf8"),
      )
    } catch {
      return fallback
    }
  }
  const [decisions, results] = await Promise.all([
    read("decisions.json", { items: {}, comment: "" }),
    read("results.json", {}),
  ])
  const manifests = Object.fromEntries(
    await Promise.all(
      registryItems.map(async (item) => [
        item.name,
        await read(`manifests/${item.name}.json`, {}),
      ]),
    ),
  )
  return NextResponse.json(
    { decisions, results, manifests },
    { headers: { "Cache-Control": "no-store" } },
  )
}

const slugs = new Set([
  ...registryItems.map((item) => item.name),
  ...docsNavigation
    .filter((section) =>
      ["components", "effects", "hooks"].includes(section.slug),
    )
    .flatMap((section) => section.items.map((item) => item.slug)),
])
const statuses = new Set(["", "accepted", "revise", "delete"])
let pendingWrite = Promise.resolve()

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development")
    return new NextResponse(null, { status: 404 })

  const body = await request.json().catch(() => null)
  if (
    !body ||
    typeof body.slug !== "string" ||
    !slugs.has(body.slug) ||
    typeof body.comment !== "string" ||
    !statuses.has(body.status)
  )
    return new NextResponse("Invalid decision", { status: 400 })

  const { slug, status, comment } = body
  const file = path.join(process.cwd(), "review", "decisions.json")
  // Serialize read-modify-write so overlapping reviews preserve both decisions.
  const write = pendingWrite.then(async () => {
    const decisions = JSON.parse(await readFile(file, "utf8"))
    decisions.items[slug] = { status, comment }
    const temporary = `${file}.${randomUUID()}.tmp`
    try {
      await writeFile(
        temporary,
        `${JSON.stringify(decisions, null, 2)}\n`,
        "utf8",
      )
      await rename(temporary, file)
    } catch (error) {
      await rm(temporary, { force: true }).catch(() => {})
      throw error
    }
    return decisions
  })
  pendingWrite = write.then(
    () => undefined,
    () => undefined,
  )
  try {
    return NextResponse.json({ decisions: await write })
  } catch (error) {
    console.error("Unable to save review decision", error)
    return new NextResponse("Unable to save", { status: 500 })
  }
}
