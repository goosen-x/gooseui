import { createCore, localCatalog } from "../../lib/builder/core"
import { run } from "../../lib/cli/run"

// The npm entry point scaffolds an app by default. Keep the existing Builder
// command in the source checkout compatible with document-only workflows.
const argv = process.argv.slice(2)
if (argv[0] === "create" && !argv.includes("--app")) {
  const index = argv.indexOf("--document")
  if (index < 0) argv.push("--app")
  else argv.splice(index, 1)
}
run(argv, process, createCore(localCatalog)).then(code => { process.exitCode = code })
