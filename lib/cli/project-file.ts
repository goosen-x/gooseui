import { randomUUID } from "node:crypto"
import {
  link,
  lstat,
  readdir,
  readFile,
  rename,
  unlink,
  writeFile,
} from "node:fs/promises"
import { dirname, join, parse, resolve, sep } from "node:path"
import { fail } from "./output"

export function parseJson(text: string) {
  try {
    return JSON.parse(text) as unknown
  } catch {
    fail(1, "invalid_json", "project")
  }
}
export function serialize(doc: unknown) {
  return JSON.stringify(doc, null, 2) + "\n"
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
    await writeFile(temp, next, { flag: "wx", mode })
    try {
      const bytes = await readFile(temp, "utf8")
      if (bytes !== next) fail(3, "incomplete_write", "project")
      verify(parseJson(bytes))
      await checkPath(file)
      if (expected === null) {
        await checkEmpty(dirname(file), [lock, temp])
        await link(temp, file)
      } else {
        if ((await readFile(file, "utf8")) !== expected)
          fail(3, "project_changed", "project")
        await rename(temp, file)
        return
      }
    } catch (error) {
      await unlink(temp)
      throw error
    }
    await unlink(temp)
  } finally {
    await unlink(lock)
  }
}
