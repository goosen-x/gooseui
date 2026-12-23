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
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/gooseui/ui/table"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const INVOICES = [
  ["INV001", "paid", "card", 250],
  ["INV002", "pending", "paypal", 150],
  ["INV003", "unpaid", "transfer", 350],
  ["INV004", "paid", "card", 450],
  ["INV005", "paid", "paypal", 550],
] as const

const SERVERS = [
  [
    "eu-central-1",
    "Frankfurt",
    "8 vCPU",
    "32 GB",
    "99.99%",
    "41 ms",
    "v2.14.0",
  ],
  ["us-east-1", "Virginia", "16 vCPU", "64 GB", "99.95%", "88 ms", "v2.14.0"],
  ["ap-south-1", "Mumbai", "4 vCPU", "16 GB", "99.90%", "132 ms", "v2.13.2"],
] as const

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value,
  )

const en = {
  title: "Table",
  description: "Plain table markup: header, body, footer and caption",
  intro:
    "Table parts with the same names as in shadcn/ui, rendered on the server as plain <table> markup with no JavaScript. A table wider than its box scrolls inside its container: the scrollbar stays visible, the edge that hides content fades out, and browsers with ::scroll-button() draw round arrow buttons. For sorting, search and pagination use Data Table.",
  browserSupport: "Browser Support",
  supportScrollDriven:
    "Fades the edge that hides more columns. Without it there is no fade, the scrollbar still shows that the table scrolls.",
  supportScrollButtons:
    "Round arrow buttons on the edges, drawn by the browser. Without them scroll with the scrollbar, Shift + wheel or a trackpad.",
  preview: "Preview",
  caption: "A list of your recent invoices.",
  headers: {
    invoice: "Invoice",
    status: "Status",
    method: "Method",
    amount: "Amount",
  },
  statuses: { paid: "Paid", pending: "Pending", unpaid: "Unpaid" },
  methods: { card: "Credit card", paypal: "PayPal", transfer: "Bank transfer" },
  total: "Total",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  wideTitle: "Wide table",
  wideText:
    "In a narrow container the table scrolls sideways. Arrows and fades appear only on the side that has more to show.",
  serverHeaders: [
    "Region",
    "City",
    "CPU",
    "Memory",
    "Uptime",
    "Latency",
    "Version",
  ],
  selectedTitle: "Selected row",
  selectedText:
    'data-state="selected" on TableRow highlights it, the same attribute shadcn/ui uses.',
  props: "Props",
  pContainerClassName:
    "Classes for the scroll container, e.g. a max height (Table)",
  pScrollLeftLabel: "Accessible name of the left scroll button (Table)",
  pScrollRightLabel: "Accessible name of the right scroll button (Table)",
  pState: '"selected" highlights the row (TableRow)',
  pClassName: "Additional CSS classes on any part",
  pRest: "Every part accepts the attributes of its HTML element",
  scrollLeft: "Scroll left",
  scrollRight: "Scroll right",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Table",
    description: "Простая разметка таблицы: шапка, тело, итог и подпись",
    intro:
      "Части таблицы с теми же именами, что в shadcn/ui, рендерятся на сервере простой разметкой <table> без JavaScript. Таблица шире своего блока прокручивается внутри контейнера: полоса прокрутки всегда видна, край, за которым есть ещё колонки, затухает, а браузеры с ::scroll-button() рисуют круглые кнопки-стрелки. Для сортировки, поиска и пагинации есть Data Table.",
    browserSupport: "Поддержка браузеров",
    supportScrollDriven:
      "Затемняет край, за которым есть ещё колонки. Без поддержки затухания нет, полоса прокрутки всё равно показывает, что таблица прокручивается.",
    supportScrollButtons:
      "Круглые кнопки-стрелки по краям, их рисует браузер. Без поддержки прокручивайте полосой, Shift + колесо или тачпадом.",
    preview: "Превью",
    caption: "Список последних счетов.",
    headers: {
      invoice: "Счёт",
      status: "Статус",
      method: "Способ",
      amount: "Сумма",
    },
    statuses: { paid: "Оплачен", pending: "В обработке", unpaid: "Не оплачен" },
    methods: {
      card: "Банковская карта",
      paypal: "PayPal",
      transfer: "Банковский перевод",
    },
    total: "Итого",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    wideTitle: "Широкая таблица",
    wideText:
      "В узком контейнере таблица прокручивается вбок. Стрелки и затухание появляются только с той стороны, где есть что показать.",
    serverHeaders: [
      "Регион",
      "Город",
      "CPU",
      "Память",
      "Аптайм",
      "Задержка",
      "Версия",
    ],
    selectedTitle: "Выбранная строка",
    selectedText:
      'data-state="selected" у TableRow подсвечивает строку, тот же атрибут, что в shadcn/ui.',
    props: "Пропсы",
    pContainerClassName:
      "Классы контейнера прокрутки, например максимальная высота (Table)",
    pScrollLeftLabel: "Доступное имя левой кнопки прокрутки (Table)",
    pScrollRightLabel: "Доступное имя правой кнопки прокрутки (Table)",
    pState: '"selected" подсвечивает строку (TableRow)',
    pClassName: "Дополнительные CSS-классы для любой части",
    pRest: "Каждая часть принимает атрибуты своего HTML-элемента",
    scrollLeft: "Прокрутить влево",
    scrollRight: "Прокрутить вправо",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/table",
    title: t.title,
    description: t.description,
  })
}

export default async function TablePage({ params }: Props) {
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
  ]

  const total = INVOICES.reduce((sum, row) => sum + row[3], 0)

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            {
              featureId: "scroll-driven-animations",
              description: t.supportScrollDriven,
            },
            {
              featureId: "scroll-buttons",
              description: t.supportScrollButtons,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <div className="w-full max-w-xl rounded-lg border bg-background p-2">
              <Table
                scrollLeftLabel={t.scrollLeft}
                scrollRightLabel={t.scrollRight}
              >
                <TableCaption>{t.caption}</TableCaption>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">{t.headers.invoice}</TableHead>
                    <TableHead>{t.headers.status}</TableHead>
                    <TableHead>{t.headers.method}</TableHead>
                    <TableHead className="text-right">
                      {t.headers.amount}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {INVOICES.map(([invoice, status, method, amount]) => (
                    <TableRow key={invoice}>
                      <TableCell className="font-medium">{invoice}</TableCell>
                      <TableCell>{t.statuses[status]}</TableCell>
                      <TableCell>{t.methods[method]}</TableCell>
                      <TableCell className="text-right">
                        {money(amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell colSpan={3}>{t.total}</TableCell>
                    <TableCell className="text-right">{money(total)}</TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="table" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="table"
            react={`import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default function Example() {
  return (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">INV001</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell className="text-right">$250.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.wideTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.wideText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="w-full max-w-sm rounded-lg border bg-background p-2">
                  <Table
                    scrollLeftLabel={t.scrollLeft}
                    scrollRightLabel={t.scrollRight}
                  >
                    <TableHeader>
                      <TableRow>
                        {t.serverHeaders.map((header) => (
                          <TableHead key={header}>{header}</TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {SERVERS.map((row) => (
                        <TableRow key={row[0]}>
                          {row.map((cell, index) => (
                            <TableCell
                              key={cell}
                              className={index === 0 ? "font-mono" : undefined}
                            >
                              {cell}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
              <CodeBlock className="mt-4">{`<div className="max-w-sm">
  <Table scrollLeftLabel="Scroll left" scrollRightLabel="Scroll right">
    …
  </Table>
</div>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.selectedTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.selectedText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="w-full max-w-md rounded-lg border bg-background p-2">
                  <Table
                    scrollLeftLabel={t.scrollLeft}
                    scrollRightLabel={t.scrollRight}
                  >
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t.headers.invoice}</TableHead>
                        <TableHead>{t.headers.status}</TableHead>
                        <TableHead className="text-right">
                          {t.headers.amount}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {INVOICES.slice(0, 3).map(
                        ([invoice, status, , amount], index) => (
                          <TableRow
                            key={invoice}
                            data-state={index === 1 ? "selected" : undefined}
                          >
                            <TableCell className="font-medium">
                              {invoice}
                            </TableCell>
                            <TableCell>{t.statuses[status]}</TableCell>
                            <TableCell className="text-right">
                              {money(amount)}
                            </TableCell>
                          </TableRow>
                        ),
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
              <CodeBlock className="mt-4">{`<TableRow data-state="selected">…</TableRow>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "containerClassName",
              type: "string",
              description: t.pContainerClassName,
            },
            {
              name: "scrollLeftLabel",
              type: "string",
              default: '"Scroll left"',
              description: t.pScrollLeftLabel,
            },
            {
              name: "scrollRightLabel",
              type: "string",
              default: '"Scroll right"',
              description: t.pScrollRightLabel,
            },
            {
              name: "data-state",
              type: '"selected"',
              description: t.pState,
            },
            { name: "className", type: "string", description: t.pClassName },
            {
              name: "...props",
              type: "React.ComponentProps<…>",
              description: t.pRest,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
