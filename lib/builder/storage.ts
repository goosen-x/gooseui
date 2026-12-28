import type { SiteDocument } from "./document"
import { readDocument } from "./migrations"

type Stored = { revision: number; current: unknown; previous?: unknown }
type Restored = { revision: number; doc?: SiteDocument; original?: unknown }

export class Conflict extends Error {}

export function restore(record?: Stored): Restored {
  if (record === undefined) return { revision: 0 }
  if (!record || !Number.isSafeInteger(record.revision) || record.revision < 1)
    return { revision: 0, original: record }
  const { revision, current, previous } = record
  try {
    return { revision, doc: readDocument(current) }
  } catch {
    const original = current === undefined ? record : current
    try {
      return { revision, doc: readDocument(previous), original }
    } catch {
      return { revision, original }
    }
  }
}
export function nextRecord(
  record: Stored | undefined,
  expected: number,
  doc: SiteDocument,
) {
  if ((record === undefined ? 0 : record.revision) !== expected)
    throw new Conflict()
  return {
    revision: expected + 1,
    current: readDocument(doc),
    previous: record ? readDocument(record.current) : undefined,
  }
}

const storeName = "projects"
// Compare the revision and replace the record in the same transaction.
// A successful put request can still be rolled back until oncomplete.
function transact<T>(
  key: string,
  mode: IDBTransactionMode,
  run: (record: Stored | undefined, store: IDBObjectStore) => T,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("gooseui-builder", 1)
    open.onupgradeneeded = () => open.result.createObjectStore(storeName)
    open.onerror = () => reject(open.error)
    let blocked = false
    open.onblocked = () => {
      blocked = true
      reject(new Error("blocked"))
    }
    open.onsuccess = () => {
      const db = open.result
      try {
        if (blocked) return
        const tx = db.transaction(storeName, mode)
        const store = tx.objectStore(storeName)
        const get = store.get(key)
        let result: T
        tx.oncomplete = () => resolve(result)
        tx.onabort = () => reject(tx.error ?? new Error("aborted"))
        get.onsuccess = () => {
          try {
            result = run(get.result, store)
          } catch (error) {
            reject(error)
            tx.abort()
          }
        }
      } catch (error) {
        reject(error)
      } finally {
        db.close()
      }
    }
  })
}
export function loadProject(key: string) {
  return transact(key, "readonly", restore)
}
export function saveProject(key: string, expected: number, doc: SiteDocument) {
  return transact(key, "readwrite", (record, store) => {
    const next = nextRecord(record, expected, doc)
    store.put(next, key)
    return next.revision
  })
}
