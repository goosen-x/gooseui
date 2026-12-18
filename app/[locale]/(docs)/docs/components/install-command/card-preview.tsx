"use client"

import { Copy } from "lucide-react"
import {
  getInstallCommand,
  PACKAGE_MANAGERS,
} from "@/registry/gooseui/ui/install-command"

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 rounded-lg border bg-muted/30">
      <div className="flex items-center gap-1 border-b border-border/50 p-1">
        <div className="grid min-w-0 flex-1 grid-cols-4 gap-0.5 text-center text-[.625rem] leading-4">
          {PACKAGE_MANAGERS.map((manager) => (
            <span
              key={manager}
              data-active={manager === "npm" || undefined}
              className="rounded border border-transparent text-muted-foreground data-active:border-input data-active:bg-accent data-active:font-medium data-active:text-foreground"
            >
              {manager}
            </span>
          ))}
        </div>
        <Copy
          aria-hidden="true"
          className="mr-0.5 size-3 shrink-0 text-muted-foreground"
        />
      </div>
      <pre className="px-2 py-2 font-mono text-[.625rem] leading-4 whitespace-pre-wrap">
        <code>{getInstallCommand("@gooseui/button", "npm")}</code>
      </pre>
    </div>
  )
}
