import { createCore, localCatalog } from "../lib/builder/core"
import { run } from "../lib/cli/run"
run(process.argv.slice(2), process, createCore(localCatalog)).then((code) => {
  process.exitCode = code
})
