import { fileURLToPath } from "node:url"

export default {
  output: "export",
  basePath: "/examples",
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  experimental: { cpus: 2 },
}
