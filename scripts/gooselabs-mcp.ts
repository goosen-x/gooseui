import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { createGooseUIServer } from "../lib/mcp/server"

serveStdio(createGooseUIServer)
