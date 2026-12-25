import { fileURLToPath } from "node:url"

export default {
  output: "export",
  basePath: "/examples",
  // Unchanged pages stay the same files after a new build, the image then reuses its layer with public
  generateBuildId: () => "examples",
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  experimental: { cpus: 2 },
}
