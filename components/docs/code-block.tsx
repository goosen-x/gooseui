import { useLocale } from "next-intl"
import {
  CodeBlockActions,
  CodeBlockContent,
  CodeBlock as RegistryCodeBlock,
} from "@/registry/gooseui/ui/code-block"
import { DocsCodeBlockCopyButton } from "./code-block-copy-button"

interface CodeBlockProps {
  children: string
  className?: string
  enableHighlight?: boolean
  /** Language for syntax coloring; languages the highlighter does not know (css) stay plain. */
  language?: string
  /** File name shown above the code, e.g. index.html. */
  title?: string
}

export function CodeBlock({
  children,
  className,
  enableHighlight = true,
  language = "tsx",
  title,
}: CodeBlockProps) {
  const ru = useLocale() === "ru"

  return (
    <RegistryCodeBlock
      code={children}
      language={enableHighlight ? language : undefined}
      enableHighlight={enableHighlight}
      className={className}
    >
      <CodeBlockActions
        className={`${title ? "justify-between" : "justify-end"} px-2 pt-2`}
      >
        {title && (
          <span
            data-code-title
            className="min-w-0 truncate px-2 font-mono text-xs font-medium text-muted-foreground"
          >
            {title}
          </span>
        )}
        <DocsCodeBlockCopyButton />
      </CodeBlockActions>
      <CodeBlockContent
        aria-label={title ?? (ru ? "Исходный код" : "Source code")}
        className="max-h-[22.75rem] pt-1"
        scrollLabels={{
          previous: ru ? "Прокрутить код влево" : "Scroll code left",
          next: ru ? "Прокрутить код вправо" : "Scroll code right",
        }}
      />
    </RegistryCodeBlock>
  )
}
