import { randomUUID } from "node:crypto"
import { readFile, rename, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { NextResponse } from "next/server"
import { docsNavigation } from "@/lib/config/docs-navigation"
import { draftBuild } from "@/lib/review-build"
import draftRegistry from "@/registry.drafts.json"
import registry from "@/registry.json"

const registryItems = [...registry.items, ...draftRegistry.items]

export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development")
    return new NextResponse(null, { status: 404 })
  const slug = new URL(request.url).searchParams.get("slug")
  const selected = registryItems.filter((item) => !slug || item.name === slug)
  const variants = draftRegistry.items.filter(
    (item) => slug && (item.name === slug || item.name === `${slug}-css`),
  )
  const read = async (file: string, fallback: unknown) => {
    try {
      return JSON.parse(
        await readFile(path.join(process.cwd(), "review", file), "utf8"),
      )
    } catch {
      return fallback
    }
  }
  const [decisions, results, builds] = await Promise.all([
    read("decisions.json", { items: {}, comment: "" }),
    read("results.json", {}),
    Promise.all(variants.map(draftBuild)),
  ])
  const manifests = Object.fromEntries(
    await Promise.all(
      selected.map(async (item) => [
        item.name,
        await read(`manifests/${item.name}.json`, {}),
      ]),
    ),
  )
  return NextResponse.json(
    {
      decisions,
      results: slug ? { [slug]: results?.[slug] } : results,
      manifests,
      builds,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}

const slugs = new Set([
  ...registry.items.map((item) => item.name),
  ...draftRegistry.items
    .filter((item) => item.type === "registry:block")
    .map((item) => item.name),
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
