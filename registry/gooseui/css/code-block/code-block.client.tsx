"use client"

import * as React from "react"
import { Button } from "../gooseui-internal/button"
import styles from "./code-block.module.css"
import { CopyButton, type CopyButtonProps } from "./copy-button"

export type Diff = "added" | "removed"
export type SyntaxToken = { kind: string; text: string }
type CodeContext = {
  code: string
  language?: string
  syntaxLines?: SyntaxToken[][]
  lineNumbers: boolean
  wrap: boolean
  highlightedLines: readonly number[]
  diffLines: Readonly<Record<number, Diff>>
  diffLabels?: { added: string; removed: string }
}
const CodeBlockContext = React.createContext<CodeContext | null>(null)

export function CodeBlockProvider({
  value,
  children,
}: {
  value: CodeContext
  children: React.ReactNode
}) {
  return (
    <CodeBlockContext.Provider value={value}>
      {children}
    </CodeBlockContext.Provider>
  )
}
function useCodeBlock() {
  const context = React.useContext(CodeBlockContext)
  if (!context) throw new Error("CodeBlock parts must be inside CodeBlock")
  return context
}

export function CodeBlockCopyButton({
  labels,
  ...props
}: Omit<CopyButtonProps, "value">) {
  const { code } = useCodeBlock()
  return (
    <CopyButton
      size="sm"
      labels={{ copy: "Copy code", copied: "Code copied", ...labels }}
      {...props}
      value={code}
    />
  )
}

export type CodeBlockLineProps = React.ComponentProps<"span"> & {
  number?: number
  highlighted?: boolean
  diff?: Diff
}
export function CodeBlockLine({
  number,
  highlighted = false,
  diff,
  className,
  children,
  ...props
}: CodeBlockLineProps) {
  const { lineNumbers, diffLabels = { added: "Added", removed: "Removed" } } =
    useCodeBlock()
  return (
    <span
      data-slot="code-block-line"
      data-line={number}
      data-highlighted={highlighted}
      data-diff={diff}
      className={[styles.line, className].filter(Boolean).join(" ")}
      {...props}
    >
      {lineNumbers && (
        <span aria-hidden="true" className={styles.number}>
          {number}
        </span>
      )}
      {diff && (
        <>
          <span className={styles.srOnly}>{diffLabels[diff]}: </span>
          <span aria-hidden="true" className={styles.diff}>
            {diff === "added" ? "+" : "−"}
          </span>
        </>
      )}
      <span className={styles.text}>{children ?? "\u200b"}</span>
    </span>
  )
}

const syntaxFallback: Record<string, string> = {
  keyword: "var(--destructive)",
  entity: "var(--info, var(--primary))",
  property: "var(--info, var(--primary))",
  class: "var(--info, var(--primary))",
  string: "var(--primary)",
  comment: "var(--muted-foreground)",
  sign: "var(--muted-foreground)",
}
export type CodeBlockContentProps = Omit<React.ComponentProps<"pre">, "dir"> & {
  scrollLabels?: { previous: string; next: string }
}

function ScrollArrow({ left = false }: { left?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={left ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
    </svg>
  )
}

export function CodeBlockContent({
  className,
  children,
  scrollLabels = { previous: "Scroll code left", next: "Scroll code right" },
  ref,
  onScroll,
  ...props
}: CodeBlockContentProps) {
  const { code, language, syntaxLines, wrap, highlightedLines, diffLines } =
    useCodeBlock()
  const elementRef = React.useRef<HTMLPreElement>(null)
  const [edges, setEdges] = React.useState({ previous: false, next: false })
  const updateEdges = React.useCallback(() => {
    const el = elementRef.current
    if (!el) return
    const previous = el.scrollLeft > 1
    const next = el.scrollWidth - el.clientWidth - el.scrollLeft > 1
    setEdges((current) =>
      current.previous === previous && current.next === next
        ? current
        : { previous, next },
    )
  }, [])
  React.useEffect(() => {
    const el = elementRef.current
    if (!el) return
    updateEdges()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateEdges)
      return () => window.removeEventListener("resize", updateEdges)
    }
    const resize = new ResizeObserver(updateEdges)
    resize.observe(el)
    if (el.firstElementChild) resize.observe(el.firstElementChild)
    return () => resize.disconnect()
  }, [updateEdges])
  React.useEffect(() => {
    void code
    void wrap
    void children
    updateEdges()
  }, [code, wrap, children, updateEdges])
  const scroll = (forward: boolean) => {
    const el = elementRef.current
    if (el)
      el.scrollBy({
        left: (forward ? 1 : -1) * Math.max(1, el.clientWidth * 0.75),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      })
  }
  return (
    <div data-slot="code-block-scroll" className={styles.scroll}>
      <pre
        data-slot="code-block-content"
        tabIndex={0}
        aria-label="Code"
        className={[styles.pre, className].filter(Boolean).join(" ")}
        data-wrap={wrap}
        {...props}
        dir="ltr"
        ref={(node) => {
          elementRef.current = node
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        onScroll={(event) => {
          onScroll?.(event)
          updateEdges()
        }}
      >
        <code className={styles.code} data-language={language}>
          {children ??
            code.split("\n").map((line, index) => (
              <CodeBlockLine
                key={`${index}`}
                number={index + 1}
                highlighted={highlightedLines.includes(index + 1)}
                diff={diffLines[index + 1]}
              >
                {syntaxLines?.[index]?.length
                  ? syntaxLines[index].map(({ kind, text }, tokenIndex) => (
                      <span
                        key={tokenIndex}
                        data-syntax-token={kind}
                        style={{
                          // A step toward the text colour keeps the syntax hues at
                          // 4.5:1 on the code background in both themes.
                          color: syntaxFallback[kind]
                            ? `color-mix(in oklab, var(--sh-${kind}, ${syntaxFallback[kind]}) 75%, var(--foreground, CanvasText))`
                            : `var(--sh-${kind}, inherit)`,
                        }}
                      >
                        {text}
                      </span>
                    ))
                  : line || "\u200b"}
              </CodeBlockLine>
            ))}
        </code>
      </pre>
      {edges.previous && (
        <>
          <div aria-hidden="true" className={styles.fadeLeft} />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={scrollLabels.previous}
            className={styles.left}
            onClick={() => scroll(false)}
          >
            <ScrollArrow left />
          </Button>
        </>
      )}
      {edges.next && (
        <>
          <div aria-hidden="true" className={styles.fadeRight} />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={scrollLabels.next}
            className={styles.right}
            onClick={() => scroll(true)}
          >
            <ScrollArrow />
          </Button>
        </>
      )}
    </div>
  )
}
