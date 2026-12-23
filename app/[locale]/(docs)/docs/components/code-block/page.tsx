import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { CodeBlockDemo } from "./code-block-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  features: "Behavior and accessibility",
  title: "Code Block",
  description: "Syntax highlighting, line numbers, diff decorations and copy",
  intro:
    "Colors JavaScript, TypeScript, JSX, TSX and HTML using the same syntax palette as the documentation. Line numbers and diff markers decorate the source while the copy button preserves the original text. You can compose your own header and footer.",
  browserSupport: "Browser Support",
  resizeFeatureDescription:
    "Updates edge scroll buttons when the code area resizes; native scrolling and viewport resize remain available without ResizeObserver.",
  browserFeatureDescription:
    "Copies original source with Async Clipboard in secure contexts; falls back to a temporary text selection when unavailable.",
  exampleTitle: "Composed block and wrapping",
  exampleDescription:
    "Pass code to the root and compose the header, code area and footer through children. Copy buttons share the same source string.",
  compactTitle: "Without a header",
  compactDescription:
    "This is the layout used in our docs. Pass the source through code and render CodeBlockActions with a copy button, followed by CodeBlockContent. The header only appears if you include CodeBlockHeader in this composition.",
  propRows: [
    {
      name: "code / children",
      type: "string / ReactNode",
      description:
        "Source in code or a string child. Provide code when composing parts.",
    },
    {
      name: "title / language",
      type: "string",
      description:
        "Header title and language. Use js, javascript, ts, typescript, jsx, tsx or html to enable the matching syntax colors.",
    },
    {
      name: "enableHighlight",
      type: "boolean",
      description: "Turns syntax coloring off when false.",
      default: "true",
    },
    {
      name: "lineNumbers",
      type: "boolean",
      description:
        "One-based numbers, hidden from screen readers and excluded from copying.",
      default: "false",
    },
    {
      name: "wrap",
      type: "boolean",
      description: "Wraps long source lines instead of scrolling horizontally.",
      default: "false",
    },
    {
      name: "highlightedLines",
      type: "readonly number[]",
      description: "One-based line numbers to highlight.",
      default: "[]",
    },
    {
      name: "diffLines",
      type: 'Record<number, "added" | "removed">',
      description:
        "Added/removed decorations; source does not include diff markers.",
      default: "{}",
    },
    {
      name: "diffLabels",
      type: "{ added: string; removed: string }",
      description: "Screen reader descriptions of added and removed rows.",
      default: "Added / Removed",
    },
    {
      name: "copyButtonProps",
      type: 'Omit<CopyButtonProps, "value">',
      description:
        "Default copy button labels, disabled, onCopy and onCopyError. Pass directly to CodeBlockCopyButton in composed blocks.",
    },
    {
      name: "contentProps / CodeBlockContent",
      type: 'ComponentProps<"pre"> & { scrollLabels?: { previous: string; next: string } }',
      description:
        "Pre attributes, accessible source name and scroll button labels. Use contentProps in the shorthand form.",
    },
    {
      name: "CodeBlockLine",
      type: '{ number?: number; highlighted?: boolean; diff?: "added" | "removed" }',
      description:
        "Optional custom row within CodeBlockContent. Requires CodeBlock context; does not change the copied code.",
    },
    {
      name: "Header / Title / Actions / Footer",
      type: 'ComponentProps<"div">',
      description:
        "Individual parts accept native HTML attributes and className.",
    },
  ],
  notes: [
    "The full code string is copied, including a trailing newline. Pass diff decorations separately; do not put diff markers in code unless you want them copied.",
    "CodeBlockContent sets dir=ltr to retain source reading order inside RTL pages. Long lines have edge scroll buttons, fades and a thin scrollbar; wrap enables wrapping.",
    "Added and removed lines include screen reader descriptions and visible signs. Color is not their only distinction.",
    "Handle onCopyError when your app needs visible error feedback. This component does not call website toast hooks.",
    "Code is rendered as React text. Unspecified and unsupported languages use plain text.",
  ],
}
const content: Dict<typeof en> = {
  en,
  ru: {
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    features: "Поведение и доступность",
    title: "Code Block",
    description:
      "Подсветка синтаксиса, номера строк, отметки изменений и копирование",
    intro:
      "Подсвечивает JavaScript, TypeScript, JSX, TSX и HTML той же палитрой, что и документация. Номера строк и отметки изменений оформляют исходник, а кнопка копирует оригинальный текст. Шапку и подвал можно собрать из отдельных частей.",
    browserSupport: "Поддержка браузеров",
    resizeFeatureDescription:
      "Обновляет кнопки прокрутки при изменении размера области; без ResizeObserver остаются нативная прокрутка и обновление при изменении окна.",
    browserFeatureDescription:
      "Копирует исходный код через Async Clipboard в безопасном контексте; при недоступности использует временное выделение текста.",
    exampleTitle: "Составной блок и перенос строк",
    exampleDescription:
      "Передайте code корню, а шапку, область кода и подвал — через children. Все кнопки внутри используют один исходный текст.",
    compactTitle: "Без шапки",
    compactDescription:
      "Так устроены блоки в нашей документации. Передайте исходник через code и добавьте CodeBlockActions с кнопкой копирования, а ниже — CodeBlockContent. В составном блоке шапка появится, если добавить CodeBlockHeader.",
    propRows: [
      {
        name: "code / children",
        type: "string / ReactNode",
        description:
          "Исходная строка в code или строка в children. Для составных частей передавайте code.",
      },
      {
        name: "title / language",
        type: "string",
        description:
          "Название шапки и язык. Подсветка включается для js, javascript, ts, typescript, jsx, tsx и html.",
      },
      {
        name: "enableHighlight",
        type: "boolean",
        description: "Значение false отключает подсветку синтаксиса.",
        default: "true",
      },
      {
        name: "lineNumbers",
        type: "boolean",
        description:
          "Номера с единицы; скрыты от скринридеров и не попадают в копию.",
        default: "false",
      },
      {
        name: "wrap",
        type: "boolean",
        description:
          "Переносит длинные строки вместо горизонтальной прокрутки.",
        default: "false",
      },
      {
        name: "highlightedLines",
        type: "readonly number[]",
        description: "Номера выделенных строк с единицы.",
        default: "[]",
      },
      {
        name: "diffLines",
        type: 'Record<number, "added" | "removed">',
        description:
          "Отметки изменений; исходный текст не содержит diff-маркеров.",
        default: "{}",
      },
      {
        name: "diffLabels",
        type: "{ added: string; removed: string }",
        description: "Описания добавленных и удалённых строк для скринридера.",
        default: "Added / Removed",
      },
      {
        name: "copyButtonProps",
        type: 'Omit<CopyButtonProps, "value">',
        description:
          "Настройки стандартной кнопки: labels, disabled, onCopy и onCopyError. Для составного блока передайте их CodeBlockCopyButton.",
      },
      {
        name: "contentProps / CodeBlockContent",
        type: 'ComponentProps<"pre"> & { scrollLabels?: { previous: string; next: string } }',
        description:
          "Атрибуты pre, доступное имя кода и подписи кнопок прокрутки. Для краткой формы передавайте contentProps.",
      },
      {
        name: "CodeBlockLine",
        type: '{ number?: number; highlighted?: boolean; diff?: "added" | "removed" }',
        description:
          "Строка для своей области CodeBlockContent. Требует контекст CodeBlock; не меняет code для копирования.",
      },
      {
        name: "Header / Title / Actions / Footer",
        type: 'ComponentProps<"div">',
        description:
          "Отдельные части принимают обычные HTML-атрибуты и className.",
      },
    ],
    notes: [
      "Строка code копируется целиком, включая конечный перевод строки. Отметки diff передаются отдельно: не добавляйте их в code, если они не нужны в копии.",
      "CodeBlockContent задаёт dir=ltr, чтобы код читался последовательно внутри RTL-страницы. Длинные строки имеют кнопки по краям, градиенты и тонкий скроллбар; wrap включает переносы.",
      "Добавленные и удалённые строки обозначаются текстом для скринридера и знаком для зрячих. Цвет не является единственным признаком.",
      "Обрабатывайте onCopyError, если приложению нужен видимый результат ошибки. Компонент не вызывает toast сайта.",
      "React выводит код как текст. Если язык не указан или не поддерживается, код отображается без подсветки.",
    ],
  },
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/code-block",
    title: t.title,
    description: t.description,
  })
}
const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const compactSource = 'const message = "Hello, Goose UI!"\nconsole.log(message)'
const compactExample = `import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@/components/ui/code-block"

const source = ${JSON.stringify(compactSource)}

<CodeBlock code={source} language="typescript">
  <CodeBlockActions className="justify-end px-2 pt-2">
    <CodeBlockCopyButton />
  </CodeBlockActions>
  <CodeBlockContent className="max-h-[22.75rem] pt-1" />
</CodeBlock>`

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browserSupport}
          features={[
            {
              featureId: "async-clipboard",
              description: t.browserFeatureDescription,
            },
            {
              featureId: "resize-observer",
              description: t.resizeFeatureDescription,
            },
          ]}
        />
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex min-w-0 justify-center rounded-lg bg-muted/30 px-4 py-12">
            <CodeBlockDemo locale={locale as Locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="code-block" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="code-block"
            react={
              'import { CodeBlock } from "@/components/ui/code-block"\n\n<CodeBlock\n  code={\'const message = "Hello";\\nconsole.log(message);\'}\n  title="hello.ts"\n  language="typescript"\n  lineNumbers\n  highlightedLines={[2]}\n  diffLines={{ 1: "added" }}\n/>'
            }
          />
        </section>
        <section className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <div className="space-y-4">
            <h3 id="without-header" className="scroll-m-20 text-lg font-medium">
              {t.compactTitle}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t.compactDescription}
            </p>
            <div className="flex min-w-0 justify-center rounded-lg bg-muted/30 px-4 py-8">
              <CodeBlock className="w-full max-w-xl">{compactSource}</CodeBlock>
            </div>
            <CodeBlock>{compactExample}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.exampleTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              {t.exampleDescription}
            </p>
            <div className="flex min-w-0 justify-center rounded-lg bg-muted/30 px-4 py-8">
              <CodeBlockDemo locale={locale as Locale} composed />
            </div>
            <CodeBlock className="mt-4">
              {
                'import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions,\n  CodeBlockCopyButton, CodeBlockContent, CodeBlockFooter\n} from "@/components/ui/code-block"\n\n<CodeBlock code={\'<button>Save</button>\'} wrap>\n  <CodeBlockHeader>\n    <CodeBlockTitle>button.html</CodeBlockTitle>\n    <CodeBlockActions><CodeBlockCopyButton /></CodeBlockActions>\n  </CodeBlockHeader>\n  <CodeBlockContent aria-label="HTML source" />\n  <CodeBlockFooter>Plain text preview</CodeBlockFooter>\n</CodeBlock>'
              }
            </CodeBlock>
          </div>
        </section>
        <DocsPropsTable props={t.propRows} />
        <section className="space-y-4">
          <h2 id="features" className={heading}>
            {t.features}
          </h2>
          <ul className="list-disc space-y-2 ps-6 text-sm text-muted-foreground">
            {t.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>
      </div>
    </DocsPage>
  )
}
