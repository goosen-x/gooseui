import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import {
  AttentionItem,
  AttentionList,
} from "@/registry/gooseui/ui/attention-list"

type DemoProps = { locale: Locale }

const en = {
  words: { danger: "Urgent", warning: "Warning", info: "Question" },
  rows: [
    {
      tone: "danger",
      title: "The newsletter did not go out",
      note: "1,200 readers have been waiting since 10:00",
      action: "Newsletter",
    },
    {
      tone: "warning",
      title: "The ceramics workshop is running out of clay",
      note: "What is left will do for two lessons",
      action: "Supplies",
    },
    {
      tone: "warning",
      title: "Three photos on the course page do not open",
      note: "The files were renamed on Friday",
      action: "Pages",
    },
    {
      tone: "info",
      title: "A student asks to move a lesson to Thursday",
      note: "The answer is needed before Monday",
      action: "Messages",
    },
    {
      tone: "info",
      title: "The teacher sent a new lesson plan",
      note: "Look through it before it goes to the students",
      action: "Plans",
    },
  ],
  more: "Show {count} more",
  less: "Show less",
  plain: "Payments are closed for an update until 15:00",
  plainNote: "They will open by themselves",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    words: { danger: "Срочно", warning: "Внимание", info: "Вопрос" },
    rows: [
      {
        tone: "danger",
        title: "Рассылка не ушла",
        note: "1 200 читателей ждут письма с 10:00",
        action: "Рассылка",
      },
      {
        tone: "warning",
        title: "В мастерской керамики кончается глина",
        note: "Остатка хватит на два занятия",
        action: "Закупки",
      },
      {
        tone: "warning",
        title: "На странице курса не открываются три фотографии",
        note: "В пятницу файлы переименовали",
        action: "Страницы",
      },
      {
        tone: "info",
        title: "Ученик просит перенести занятие на четверг",
        note: "Ответить нужно до понедельника",
        action: "Сообщения",
      },
      {
        tone: "info",
        title: "Преподаватель прислал новый план занятий",
        note: "Просмотрите его до отправки ученикам",
        action: "Планы",
      },
    ],
    more: "Показать ещё {count}",
    less: "Свернуть",
    plain: "Оплата закрыта на обновление до 15:00",
    plainNote: "Откроется сама",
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
        note={row.note}
        action={row.action}
        asChild
      >
        <Link href="/docs/components/attention-list#examples">{row.title}</Link>
      </AttentionItem>
      <AttentionItem
        tone="warning"
        toneLabel={t.words.warning}
        title={t.plain}
        note={t.plainNote}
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
    </AttentionList>
  )
}
