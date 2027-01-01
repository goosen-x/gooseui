import { readFile } from "node:fs/promises"
import path from "node:path"
import type draftRegistry from "@/registry.drafts.json"

// Compare the installable files, independently of any recorded browser tests.
// Both the file paths and the output name come from the local registry.
export async function draftBuild(item: (typeof draftRegistry.items)[number]) {
  const name = item.name
  const output = path.join(process.cwd(), "public/r-drafts", name + ".json")
  try {
    const built = JSON.parse(await readFile(output, "utf8"))
    const sources = await Promise.all(
      item.files.map(async (file) => ({
        path: file.path,
        content: await readFile(path.join(process.cwd(), file.path), "utf8"),
      })),
    )
    const current =
      built.name === name &&
      Array.isArray(built.files) &&
      built.files.length === sources.length &&
      sources.every((source) =>
        built.files.some(
          (file: { path: string; content: string }) =>
            file.path === source.path && file.content === source.content,
        ),
      )
    return { name, status: current ? "current" : "stale" }
  } catch {
    return { name, status: "unavailable" }
  }
}
