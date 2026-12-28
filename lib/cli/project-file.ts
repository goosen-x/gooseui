import { isUtf8 } from "node:buffer"
import { randomUUID } from "node:crypto"
import {
  link,
  lstat,
  open,
  readdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises"
import { dirname, join, parse, resolve, sep } from "node:path"
import { fail } from "./output"

export async function readText(file: string) {
  const bytes = await readFile(file)
  if (!isUtf8(bytes)) fail(1, "invalid_utf8", "project")
  return bytes.toString("utf8")
}
export function parseJson(text: string) {
  try {
    return JSON.parse(text) as unknown
  } catch {
    fail(1, "invalid_json", "project")
  }
}
async function inspect(path: string) {
  try {
    return await lstat(path)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
  }
}

export async function checkPath(file: string) {
  const path = resolve(file)
  let { root } = parse(path)
  for (const part of path.slice(root.length).split(sep)) {
    root = join(root, part)
    const stat = await inspect(root)
    if (!stat) break
    // macOS exposes these system directories through links to /private.
    if (
      process.platform === "darwin" &&
      ["/tmp", "/var", "/etc"].includes(root)
    )
      continue
    if (stat.isSymbolicLink()) fail(3, "symlink", "project")
    if (root === path && !stat.isFile()) fail(3, "not_file", "project")
  }
}

export async function checkEmpty(dir: string, ownFiles: string[] = []) {
  const stat = await inspect(dir)
  if (
    stat &&
    (!stat.isDirectory() ||
      (await readdir(dir)).some((name) => !ownFiles.includes(join(dir, name))))
  )
    fail(3, "directory_not_empty", "directory")
}

export async function saveProject(
  path: string,
  expected: string | null,
  next: string,
  verify: (doc: unknown) => void,
) {
  const file = resolve(path)
  await checkPath(file)
  const lock = file + ".lock"
  const temp = file + "." + randomUUID() + ".tmp"
  await writeFile(lock, "", { flag: "wx", mode: 0o600 })
  try {
    const mode = expected === null ? 0o600 : (await lstat(file)).mode & 0o777
    const handle = await open(temp, "wx", mode)
    let moved = false
    try {
      try {
        await handle.writeFile(next)
      } finally {
        await handle.close()
      }
      const bytes = await readText(temp)
      if (bytes !== next) fail(3, "incomplete_write", "project")
      verify(parseJson(bytes))
      await checkPath(file)
      if (expected === null) {
        await checkEmpty(dirname(file), [lock, temp])
        await link(temp, file)
      } else {
        if ((await readText(file)) !== expected)
          fail(3, "project_changed", "project")
        await rename(temp, file)
        moved = true
      }
    } finally {
      if (!moved) await unlink(temp)
    }
  } finally {
    await unlink(lock)
  }
}
