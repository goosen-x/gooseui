import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import {
  AttentionItem,
  AttentionList,
} from "@/registry/gooseui/ui/attention-list"
import { Sparkline } from "@/registry/gooseui/ui/sparkline"
import { StatCard } from "@/registry/gooseui/ui/stat-card"
import { StatusHeadline } from "@/registry/gooseui/ui/status-headline"
import { DemoButton } from "./demo-button"

type DemoProps = { locale: Locale }

const en = {
  words: {
    success: "Good",
    warning: "Warning",
    danger: "Problem",
    question: "Question",
    pending: "Waiting",
  },
  rowWords: { danger: "Urgent", warning: "Warning", question: "Question" },
  screen: {
    title: "The shop works, three things need you today",
    text: "Orders are up this week. Everything was checked at 14:20.",
    action: "Check again",
    answer: "Checked again, nothing new",
    rows: [
      {
        tone: "danger",
        title: "Card payments fail on the workbook page",
        description: "Four buyers left without paying since 09:10",
        linkLabel: "Payments",
      },
      {
        tone: "warning",
        title: "Seats on the photography course run out on Friday",
        description: "3 of 40 are left, about one is sold a day",
        linkLabel: "Courses",
      },
      {
        tone: "question",
        title: "Two refunds are waiting for your answer",
        description: "The first request came on Monday",
        linkLabel: "Refunds",
      },
    ],
    orders: "Orders this week",
    average: "Average order",
    reply: "Reply time",
    than: "vs last week",
  },
  tones: [
    {
      tone: "success",
      title: "All is well, you can close this page",
      text: "The last order came five minutes ago.",
    },
    {
      tone: "warning",
      title: "The certificate of the shop expires on Sunday",
      text: "It has not renewed itself. After that browsers will show a warning.",
    },
    {
      tone: "danger",
      title: "The shop has been closed since 14:05",
      text: "The server does not answer. The last order came at 14:02.",
    },
    {
      tone: "question",
      title: "Which price goes on the winter course?",
      text: "The page is ready and waits only for the number.",
    },
    {
      tone: "pending",
      title: "Too early to judge the new checkout",
      text: "It needs 200 orders, 64 came so far.",
    },
  ],
  long: {
    title:
      "Backups of the course videos have not run since Thursday, and the storage will be full in two days",
    text: "Delete old recordings or add space, then the copies will start by themselves.",
    action: "Free up space",
    answer: "Space is free again",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    words: {
      success: "Всё хорошо",
      warning: "Внимание",
      danger: "Проблема",
      question: "Вопрос",
      pending: "Ждём",
    },
    rowWords: { danger: "Срочно", warning: "Внимание", question: "Вопрос" },
    screen: {
      title: "Магазин работает, но три дела ждут вас сегодня",
      text: "Заказов на этой неделе больше. Последняя проверка в 14:20.",
      action: "Проверить снова",
      answer: "Проверили ещё раз, нового ничего",
      rows: [
        {
          tone: "danger",
          title: "На странице рабочих тетрадей не проходит оплата картой",
          description: "С 09:10 четыре покупателя ушли без покупки",
          linkLabel: "Платежи",
        },
        {
          tone: "warning",
          title: "Места на курсе фотографии закончатся в пятницу",
          description: "Осталось 3 из 40, в день продаётся примерно одно",
          linkLabel: "Курсы",
        },
        {
          tone: "question",
          title: "Два возврата ждут вашего ответа",
          description: "Первая просьба пришла в понедельник",
          linkLabel: "Возвраты",
        },
      ],
      orders: "Заказы за неделю",
      average: "Средний чек",
      reply: "Время ответа",
      than: "к прошлой неделе",
    },
    tones: [
      {
        tone: "success",
        title: "Всё хорошо, страницу можно закрыть",
        text: "Последний заказ пришёл пять минут назад.",
      },
      {
        tone: "warning",
        title: "Сертификат магазина закончится в воскресенье",
        text: "Сам он не продлился. Потом браузеры начнут показывать предупреждение.",
      },
      {
        tone: "danger",
        title: "Магазин закрыт с 14:05",
        text: "Сервер не отвечает. Последний заказ пришёл в 14:02.",
      },
      {
        tone: "question",
        title: "Какую цену поставить на зимний курс?",
        text: "Страница готова и ждёт только числа.",
      },
      {
        tone: "pending",
        title: "О новой оплате судить рано",
        text: "Нужно 200 заказов, пока пришло 64.",
      },
    ],
    long: {
      title:
        "Резервные копии видеоуроков не делались с четверга, а через два дня закончится место",
      text: "Удалите старые записи или добавьте места, и копирование начнётся само.",
      action: "Освободить место",
      answer: "Место освобождено",
    },
  },
}

/** Seven days from Monday, 14 December 2026 */
function week(locale: Locale, values: number[]) {
  const day = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
  return values.map((value, i) => ({
    label: day.format(Date.UTC(2026, 11, 14 + i)),
    value,
  }))
}

/** The answer, what needs attention, then the numbers */
export function FirstScreenDemo({ locale }: DemoProps) {
  const t = content[locale]
  const ru = locale === "ru"
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: ru ? "RUB" : "USD",
    maximumFractionDigits: 0,
  }).format
  const minutes = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "minute",
  }).format
  const chart = { locale, labels: ru ? sparklineRu : undefined }
  return (
    <div className="w-full overflow-hidden rounded-lg border bg-background">
      <div className="flex items-center gap-2 border-b px-4 py-3 sm:px-6">
        <DemoLogo className="size-6" />
        <span className="font-semibold">Arkelmo</span>
      </div>
      <div className="grid gap-6 p-4 sm:p-6">
        <StatusHeadline
          tone="warning"
          as="h4"
          title={t.screen.title}
          description={t.screen.text}
          toneLabel={t.words.warning}
          action={
            <DemoButton answer={t.screen.answer}>{t.screen.action}</DemoButton>
          }
        />

        <AttentionList>
          {t.screen.rows.map(({ tone, ...row }) => (
            <AttentionItem
              key={row.title}
              tone={tone as keyof typeof t.rowWords}
              toneLabel={t.rowWords[tone as keyof typeof t.rowWords]}
              href="#examples"
              {...row}
            />
          ))}
        </AttentionList>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
          <StatCard
            label={t.screen.orders}
            value={1284}
            change={12}
            description={t.screen.than}
            href="#examples"
            locale={locale}
            chart={
              <Sparkline
                label={t.screen.orders}
                points={week(locale, [148, 171, 163, 189, 204, 196, 213])}
                {...chart}
              />
            }
          />
          <StatCard
            label={t.screen.average}
            value={money(ru ? 4300 : 48)}
            change={-2}
            description={t.screen.than}
            href="#examples"
            locale={locale}
            chart={
              <Sparkline
                label={t.screen.average}
                points={week(
                  locale,
                  ru
                    ? [4250, 4320, 4290, 4310, 4280, 4330, 4320]
                    : [47, 48, 49, 47, 48, 49, 48],
                )}
                minSpan={ru ? 1000 : 10}
                formatValue={money}
                {...chart}
              />
            }
          />
          <StatCard
            label={t.screen.reply}
            value={minutes(52)}
            change={24}
            goodWhen="down"
            description={t.screen.than}
            href="#examples"
            locale={locale}
            chart={
              <Sparkline
                label={t.screen.reply}
                points={week(locale, [44, 47, 45, 52, 55, 58, 63])}
                formatValue={minutes}
                {...chart}
              />
            }
          />
        </div>
      </div>
    </div>
  )
}

const sparklineRu = {
  first: "в начале",
  last: "в конце",
  empty: "Нет данных",
}

export function HeadlinePreview({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <StatusHeadline
      tone="success"
      as="h3"
      title={t.tones[0].title}
      description={t.tones[0].text}
      toneLabel={t.words.success}
    />
  )
}

export function TonesDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid w-full gap-8">
      {t.tones.map(({ tone, title, text }) => (
        <StatusHeadline
          key={tone}
          tone={tone as keyof typeof t.words}
          as="h4"
          title={title}
          description={text}
          toneLabel={t.words[tone as keyof typeof t.words]}
        />
      ))}
    </div>
  )
}

/** Wide and in a narrow column. On a phone both are the same, so one is enough */
export function LongDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <div className="grid w-full justify-items-center gap-8">
      {["w-full", "w-full max-w-72 max-sm:hidden"].map((width) => (
        <StatusHeadline
          key={width}
          tone="danger"
          as="h4"
          title={t.long.title}
          description={t.long.text}
          toneLabel={t.words.danger}
          action={
            <DemoButton answer={t.long.answer}>{t.long.action}</DemoButton>
          }
          className={width}
        />
      ))}
    </div>
  )
}
