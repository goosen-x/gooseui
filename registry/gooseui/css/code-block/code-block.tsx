import type * as React from "react"
import { SugarHigh, tokenize } from "sugar-high"
import {
  CodeBlockContent,
  type CodeBlockContentProps,
  CodeBlockCopyButton,
  CodeBlockProvider,
  type Diff,
  type SyntaxToken,
} from "./code-block.client"
import styles from "./code-block.module.css"
import type { CopyButtonProps } from "./copy-button"

export type {
  CodeBlockContentProps,
  CodeBlockLineProps,
} from "./code-block.client"
export {
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "./code-block.client"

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
        className={[styles.root, className].filter(Boolean).join(" ")}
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
      className={[styles.header, className].filter(Boolean).join(" ")}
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
      className={[styles.title, className].filter(Boolean).join(" ")}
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
      className={[styles.actions, className].filter(Boolean).join(" ")}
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
      className={[styles.footer, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
