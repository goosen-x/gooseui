"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import {
  CopyButton,
  type CopyButtonProps,
} from "@/registry/gooseui/ui/copy-button"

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
      className="size-7 rounded-md"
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
  const {
    lineNumbers,
    wrap,
    diffLabels = { added: "Added", removed: "Removed" },
  } = useCodeBlock()
  return (
    <span
      data-slot="code-block-line"
      data-line={number}
      data-highlighted={highlighted}
      data-diff={diff}
      className={cn(
        "flex min-h-6 w-full border-s-[0.125rem] border-transparent px-4",
        highlighted && "border-primary bg-primary/10",
        diff === "added" && "border-primary bg-primary/10",
        diff === "removed" && "border-destructive bg-destructive/10",
        className,
      )}
      {...props}
    >
      {lineNumbers && (
        <span
          aria-hidden="true"
          className="w-8 shrink-0 select-none pe-4 text-end text-muted-foreground"
        >
          {number}
        </span>
      )}
      {diff && (
        <>
          <span className="sr-only">{diffLabels[diff]}: </span>
          <span
            aria-hidden="true"
            className="w-5 shrink-0 select-none text-muted-foreground"
          >
            {diff === "added" ? "+" : "−"}
          </span>
        </>
      )}
      <span
        className={cn("min-w-0 flex-1", wrap && "[overflow-wrap:anywhere]")}
      >
        {children ?? "\u200b"}
      </span>
    </span>
  )
}

const STYLES = `
[data-slot="code-block-content"] { scrollbar-width: thin; scrollbar-color: var(--muted-foreground) var(--muted); }
[data-slot="code-block-content"]::-webkit-scrollbar { height: .5rem; width: .5rem; }
[data-slot="code-block-content"]::-webkit-scrollbar-thumb { background: var(--muted-foreground); border-radius: 999rem; }
[data-slot="code-block-content"]::-webkit-scrollbar-track { background: var(--muted); }
`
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
      className="size-5"
    >
      <path d={left ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
    </svg>
  )
}

const scrollButtonClass =
  "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 rounded-full border-foreground/15 bg-background text-foreground shadow-md transition-colors hover:scale-100 hover:border-foreground/30 hover:bg-accent active:scale-100 motion-reduce:transition-none md:pointer-fine:inline-flex dark:border-foreground/20 dark:bg-popover dark:hover:bg-accent"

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
    <div data-slot="code-block-scroll" className="relative min-w-0">
      <style href="gooseui-code-block" precedence="default">
        {STYLES}
      </style>
      <pre
        data-slot="code-block-content"
        tabIndex={0}
        aria-label="Code"
        className={cn(
          "max-h-[25rem] overflow-auto py-4 font-mono text-sm leading-relaxed outline-none focus-visible:ring-[0.1875rem] focus-visible:ring-inset focus-visible:ring-ring/50",
          wrap ? "whitespace-pre-wrap" : "whitespace-pre",
          className,
        )}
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
        <code
          className={cn("block min-w-full", wrap ? "w-full" : "w-max")}
          data-language={language}
        >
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
                          color: `var(--sh-${kind}, ${syntaxFallback[kind] ?? "inherit"})`,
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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-4 md:pointer-fine:w-14 bg-linear-to-r from-background to-transparent"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={scrollLabels.previous}
            className={cn(scrollButtonClass, "left-2")}
            onClick={() => scroll(false)}
          >
            <ScrollArrow left />
          </Button>
        </>
      )}
      {edges.next && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-4 md:pointer-fine:w-14 bg-linear-to-l from-background to-transparent"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={scrollLabels.next}
            className={cn(scrollButtonClass, "right-2")}
            onClick={() => scroll(true)}
          >
            <ScrollArrow />
          </Button>
        </>
      )}
    </div>
  )
}
