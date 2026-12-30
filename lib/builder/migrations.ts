import { createCore, localCatalog } from "./core"

const core = createCore(localCatalog)

// v1 is the first published format. Only explicit, versioned conversions may
// run on this copy. Never patch an unknown schema or a newer block version.
export function readDocument(source: unknown) {
  return core.parseProject(structuredClone(source))
}
