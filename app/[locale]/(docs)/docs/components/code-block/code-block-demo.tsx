import type { Locale } from "@/i18n/routing"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/registry/gooseui/ui/code-block"

const source = `import { Button } from "@/components/ui/button"

export function SaveButton() {
  return (
    <Button type="submit">
      Save changes
    </Button>
  )
}`

export function CodeBlockDemo({
  locale,
  composed = false,
}: {
  locale: Locale
  composed?: boolean
}) {
  const ru = locale === "ru"
  const labels = {
    copy: ru ? "Скопировать код" : "Copy code",
    copied: ru ? "Код скопирован" : "Code copied",
  }
  if (composed)
    return (
      <CodeBlock
        className="w-full max-w-xl"
        code={'<button aria-label="Save">Save changes</button>'}
        language="html"
        wrap
      >
        <CodeBlockHeader>
          <CodeBlockTitle>button.html</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton labels={labels} />
          </CodeBlockActions>
        </CodeBlockHeader>
        <CodeBlockContent
          aria-label={ru ? "Исходный код HTML" : "HTML source"}
        />
        <CodeBlockFooter>
          {ru
            ? "HTML отображается с подсветкой. Кнопка в исходнике не становится элементом интерфейса."
            : "HTML syntax is highlighted. The source button is displayed as code."}
        </CodeBlockFooter>
      </CodeBlock>
    )
  return (
    <CodeBlock
      className="w-full max-w-xl"
      code={source}
      title="save-button.tsx"
      language="tsx"
      contentProps={{
        "aria-label": ru ? "Исходный код" : "Source code",
        scrollLabels: {
          previous: ru ? "Прокрутить код влево" : "Scroll code left",
          next: ru ? "Прокрутить код вправо" : "Scroll code right",
        },
      }}
      diffLabels={{
        added: ru ? "Добавлено" : "Added",
        removed: ru ? "Удалено" : "Removed",
      }}
      lineNumbers
      copyButtonProps={{ labels }}
    />
  )
}
