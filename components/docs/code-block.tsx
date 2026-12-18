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
}

export function CodeBlock({
  children,
  className,
  enableHighlight = true,
}: CodeBlockProps) {
  const ru = useLocale() === "ru"

  return (
    <RegistryCodeBlock
      code={children}
      language={enableHighlight ? "tsx" : undefined}
      enableHighlight={enableHighlight}
      className={className}
    >
      <CodeBlockActions className="justify-end px-2 pt-2">
        <DocsCodeBlockCopyButton />
      </CodeBlockActions>
      <CodeBlockContent
        aria-label={ru ? "Исходный код" : "Source code"}
        className="max-h-[22.75rem] pt-1"
        scrollLabels={{
          previous: ru ? "Прокрутить код влево" : "Scroll code left",
          next: ru ? "Прокрутить код вправо" : "Scroll code right",
        }}
      />
    </RegistryCodeBlock>
  )
}
