import type * as React from "react"
import { SugarHigh, tokenize } from "sugar-high"
import { cn } from "@/lib/utils"
import {
  CodeBlockContent,
  type CodeBlockContentProps,
  CodeBlockCopyButton,
  CodeBlockProvider,
  type Diff,
  type SyntaxToken,
} from "@/registry/gooseui/ui/code-block.client"
import type { CopyButtonProps } from "@/registry/gooseui/ui/copy-button"

export type {
  CodeBlockContentProps,
  CodeBlockLineProps,
} from "@/registry/gooseui/ui/code-block.client"
export {
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@/registry/gooseui/ui/code-block.client"

export type CodeBlockProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Original source, copied verbatim. Alternatively pass a string as children. */
  code?: string
  language?: string
  /** Disable syntax coloring for supported languages. */
  enableHighlight?: boolean
  title?: string
  lineNumbers?: boolean
  wrap?: boolean
  /** One-based source line numbers. */
  highlightedLines?: readonly number[]
  /** One-based decorations; source does not include diff markers. */
  diffLines?: Readonly<Record<number, Diff>>
  diffLabels?: { added: string; removed: string }
  copyButtonProps?: Omit<CopyButtonProps, "value">
  contentProps?: Omit<CodeBlockContentProps, "children">
}

const highlightedLanguages = new Set([
  "js",
  "javascript",
  "jsx",
  "ts",
  "typescript",
  "tsx",
  "html",
])

function highlightLines(code: string): SyntaxToken[][] {
  const lines: SyntaxToken[][] = [[]]
  for (const [type, value] of tokenize(code)) {
    const kind = SugarHigh.TokenTypes[type]
    for (const [index, text] of value.split("\n").entries()) {
      if (index > 0) lines.push([])
      if (text) lines[lines.length - 1].push({ kind, text })
    }
  }
  return lines
}

/** Server-rendered frame and headings; context, scrolling and copy live in a client island. */
export function CodeBlock({
  code,
  children,
  language,
  enableHighlight = true,
  title,
  lineNumbers = false,
  wrap = false,
  highlightedLines = [],
  diffLines = {},
  diffLabels,
  copyButtonProps,
  contentProps,
  className,
  ...props
}: CodeBlockProps) {
  const composed = children != null && typeof children !== "string"
  const source = code ?? (typeof children === "string" ? children : "")
  const syntaxLines =
    enableHighlight && highlightedLanguages.has(language?.toLowerCase() ?? "")
      ? highlightLines(source)
      : undefined
  return (
    <CodeBlockProvider
      value={{
        code: source,
        language,
        syntaxLines,
        lineNumbers,
        wrap,
        highlightedLines,
        diffLines,
        diffLabels,
      }}
    >
      <div
        data-slot="code-block"
        className={cn(
          "min-w-0 overflow-hidden rounded-lg border bg-muted/30 text-foreground",
          className,
        )}
        {...props}
      >
        {composed ? (
          children
        ) : (
          <>
            <CodeBlockHeader>
              <CodeBlockTitle>{title ?? language ?? "Code"}</CodeBlockTitle>
              <CodeBlockActions>
                <CodeBlockCopyButton {...copyButtonProps} />
              </CodeBlockActions>
            </CodeBlockHeader>
            <CodeBlockContent {...contentProps} />
          </>
        )}
      </div>
    </CodeBlockProvider>
  )
}

export function CodeBlockHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-header"
      className={cn(
        "flex items-center justify-between gap-3 border-b bg-muted/40 px-4 py-2.5",
        className,
      )}
      {...props}
    />
  )
}
export function CodeBlockTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-title"
      className={cn(
        "min-w-0 truncate font-mono text-xs font-medium",
        className,
      )}
      {...props}
    />
  )
}
export function CodeBlockActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}
export function CodeBlockFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="code-block-footer"
      className={cn(
        "border-t bg-muted/20 px-4 py-3 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}
