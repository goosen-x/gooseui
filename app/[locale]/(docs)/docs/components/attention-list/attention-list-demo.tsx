import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import {
  AttentionItem,
  AttentionList,
} from "@/registry/gooseui/ui/attention-list"
import { DemoButton } from "../status-headline/demo-button"

type DemoProps = { locale: Locale }

const en = {
  words: { danger: "Urgent", warning: "Warning", question: "Question" },
  rows: [
    {
      tone: "danger",
      title: "The newsletter did not go out",
      description: "1,200 readers have been waiting since 10:00",
      linkLabel: "Newsletter",
    },
    {
      tone: "warning",
      title: "The ceramics workshop is running out of clay",
      description: "What is left will do for two lessons",
      linkLabel: "Supplies",
    },
    {
      tone: "warning",
      title: "Three photos on the course page do not open",
      description: "The files were renamed on Friday",
      linkLabel: "Pages",
    },
    {
      tone: "question",
      title: "A student asks to move a lesson to Thursday",
      description: "The answer is needed before Monday",
      linkLabel: "Messages",
    },
    {
      tone: "question",
      title: "The teacher sent a new lesson plan",
      description: "Look through it before it goes to the students",
      linkLabel: "Plans",
    },
  ],
  more: "Show {count} more",
  less: "Show less",
  export: {
    title: "The export of orders stopped halfway",
    text: "The connection broke at 14:20",
    button: "Try again",
    answer: "The export has started again",
  },
  plain: {
    title: "Payments are closed for an update until 15:00",
    text: "They will open by themselves",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    words: { danger: "Срочно", warning: "Внимание", question: "Вопрос" },
    rows: [
      {
        tone: "danger",
        title: "Рассылка не ушла",
        description: "1 200 читателей ждут письма с 10:00",
        linkLabel: "Рассылка",
      },
      {
        tone: "warning",
        title: "В мастерской керамики кончается глина",
        description: "Остатка хватит на два занятия",
        linkLabel: "Закупки",
      },
      {
        tone: "warning",
        title: "На странице курса не открываются три фотографии",
        description: "В пятницу файлы переименовали",
        linkLabel: "Страницы",
      },
      {
        tone: "question",
        title: "Ученик просит перенести занятие на четверг",
        description: "Ответить нужно до понедельника",
        linkLabel: "Сообщения",
      },
      {
        tone: "question",
        title: "Преподаватель прислал новый план занятий",
        description: "Просмотрите его до отправки ученикам",
        linkLabel: "Планы",
      },
    ],
    more: "Показать ещё {count}",
    less: "Свернуть",
    export: {
      title: "Выгрузка заказов оборвалась на середине",
      text: "В 14:20 пропала связь",
      button: "Повторить",
      answer: "Выгрузка началась заново",
    },
    plain: {
      title: "Оплата закрыта на обновление до 15:00",
      text: "Откроется сама",
    },
  },
}

/** The most serious first, as in a real list */
function rows(locale: Locale, picks: number[]) {
  const t = content[locale]
  return picks.map((i) => {
    const row = t.rows[i]
    const tone = row.tone as keyof typeof t.words
    return (
      <AttentionItem
        key={row.title}
        {...row}
        tone={tone}
        toneLabel={t.words[tone]}
        href="#examples"
      />
    )
  })
}

/** A row with a button in place of the link */
function ExportRow({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <AttentionItem
      tone="warning"
      toneLabel={t.words.warning}
      title={t.export.title}
      description={t.export.text}
      action={
        <DemoButton answer={t.export.answer}>{t.export.button}</DemoButton>
      }
    />
  )
}

export function AttentionPreview({ locale }: DemoProps) {
  return <AttentionList>{rows(locale, [0, 1, 3])}</AttentionList>
}

export function AttentionLinkDemo({ locale }: DemoProps) {
  const t = content[locale]
  const row = t.rows[1]
  return (
    <AttentionList>
      <AttentionItem
        tone="warning"
        toneLabel={t.words.warning}
        description={row.description}
        linkLabel={row.linkLabel}
        asChild
      >
        <Link href="/docs/components/attention-list#examples">{row.title}</Link>
      </AttentionItem>
      <ExportRow locale={locale} />
      <AttentionItem
        tone="warning"
        toneLabel={t.words.warning}
        title={t.plain.title}
        description={t.plain.text}
      />
    </AttentionList>
  )
}

export function AttentionLimitDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <AttentionList
      limit={2}
      moreLabel={(count) => t.more.replace("{count}", String(count))}
      lessLabel={t.less}
    >
      {rows(locale, [0, 1, 2, 3, 4])}
    </AttentionList>
  )
}

export function AttentionNarrowDemo({ locale }: DemoProps) {
  return (
    <AttentionList className="mx-auto max-w-72">
      {rows(locale, [0, 1])}
      <ExportRow locale={locale} />
    </AttentionList>
  )
}
