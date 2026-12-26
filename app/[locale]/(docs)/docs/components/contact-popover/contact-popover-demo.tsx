"use client"

import { useRef } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { Button } from "@/registry/gooseui/ui/button"
import { ContactPopover } from "@/registry/gooseui/ui/contact-popover"

const en = {
  labels: {},
  button: "Contact us",
  title: "Leave a request",
  text: "We will call you back and help you choose a course.",
  name: "Name",
  phone: "Phone",
  phoneExample: "+1 555 0100",
  email: "Email",
  emailExample: "you@example.com",
  consent: "I agree to the processing of my data under the",
  policy: "privacy policy",
  news: "Send me the schedule once a month",
  ask: "Ask a question",
  askTitle: "Ask a question",
  askText: "We answer by email within one working day.",
  message: "Your question",
  nav: ["Courses", "Workshops", "Teachers"],
  navLabel: "Header example",
  book: "Book a workshop",
  bookTitle: "Book a workshop",
  bookText: "Tell us how to reach you, and we will suggest a date.",
  failing: "Try to send",
  failingTitle: "The first try fails",
  failingText: "Send the form twice to see the error and the retry.",
}

const texts: Dict<typeof en> = {
  en,
  ru: {
    labels: {
      submit: "Отправить",
      sending: "Отправляем",
      retry: "Повторить",
      failed: "Заявка не ушла. Проверьте связь и попробуйте ещё раз.",
      sentTitle: "Спасибо",
      sent: "Заявка у нас, скоро с вами свяжемся.",
      checked: "Поля заполнены верно. Отправка пока не подключена.",
      close: "Закрыть",
      required: "Заполните это поле",
      email: "Проверьте адрес почты",
      tel: "Проверьте номер телефона",
      consent: "Отметьте, чтобы продолжить",
    },
    button: "Связаться с нами",
    title: "Оставьте заявку",
    text: "Перезвоним и поможем выбрать курс.",
    name: "Имя",
    phone: "Телефон",
    phoneExample: "+1 555 0100",
    email: "Почта",
    emailExample: "you@example.com",
    consent: "Согласен на обработку данных по",
    policy: "политике конфиденциальности",
    news: "Присылайте расписание раз в месяц",
    ask: "Задать вопрос",
    askTitle: "Задайте вопрос",
    askText: "Ответим на почту в течение рабочего дня.",
    message: "Ваш вопрос",
    nav: ["Курсы", "Мастер-классы", "Преподаватели"],
    navLabel: "Пример шапки",
    book: "Записаться",
    bookTitle: "Запись на мастер-класс",
    bookText: "Оставьте контакты, и мы предложим дату.",
    failing: "Попробовать",
    failingTitle: "Первая попытка не удастся",
    failingText: "Отправьте форму дважды, чтобы увидеть ошибку и повтор.",
  } as unknown as typeof en,
}

type DemoProps = { locale: Locale }

/** The demos send nothing, they only wait as long as a request would take. */
const pause = () => new Promise<void>((done) => setTimeout(done, 900))

const consent = (t: typeof en) => ({
  name: "consent",
  required: true,
  label: (
    <>
      {t.consent} <a href="#usage">{t.policy}</a>
    </>
  ),
})

export function ContactPopoverDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <ContactPopover
      align="center"
      title={t.title}
      description={t.text}
      fields={[
        { name: "name", label: t.name },
        {
          name: "phone",
          label: t.phone,
          type: "tel",
          required: true,
          placeholder: t.phoneExample,
        },
      ]}
      consents={[consent(t)]}
      labels={t.labels}
      onSubmit={pause}
    >
      {t.button}
    </ContactPopover>
  )
}

export function ContactPopoverMessageDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <ContactPopover
      variant="outline"
      align="center"
      title={t.askTitle}
      description={t.askText}
      fields={[
        {
          name: "email",
          label: t.email,
          type: "email",
          required: true,
          placeholder: t.emailExample,
        },
        {
          name: "message",
          label: t.message,
          type: "textarea",
          required: true,
        },
      ]}
      consents={[consent(t), { name: "news", label: t.news }]}
      labels={t.labels}
      onSubmit={pause}
    >
      {t.ask}
    </ContactPopover>
  )
}

export function ContactPopoverHeaderDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <header className="flex h-16 items-center gap-6 border-b px-4 sm:px-6">
        <span className="flex items-center gap-2 font-semibold">
          <DemoLogo className="size-6" />
          Arkelmo
        </span>
        <nav aria-label={t.navLabel} className="hidden sm:flex">
          {t.nav.map((item) => (
            <Button
              key={item}
              asChild
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
            >
              <a href="#examples">{item}</a>
            </Button>
          ))}
        </nav>
        <ContactPopover
          className="ms-auto"
          title={t.bookTitle}
          description={t.bookText}
          fields={[
            { name: "name", label: t.name },
            {
              name: "phone",
              label: t.phone,
              type: "tel",
              required: true,
              placeholder: t.phoneExample,
            },
          ]}
          consents={[consent(t)]}
          labels={t.labels}
          onSubmit={pause}
        >
          {t.book}
        </ContactPopover>
      </header>
      <div aria-hidden="true" className="space-y-3 px-4 py-10 sm:px-6">
        <div className="h-5 w-2/5 rounded bg-muted" />
        <div className="h-3 w-3/5 rounded bg-muted/70" />
        <div className="h-3 w-1/2 rounded bg-muted/70" />
      </div>
    </div>
  )
}

export function ContactPopoverErrorDemo({ locale }: DemoProps) {
  const t = texts[locale]
  const attempts = useRef(0)
  return (
    <ContactPopover
      variant="secondary"
      align="center"
      title={t.failingTitle}
      description={t.failingText}
      fields={[
        {
          name: "email",
          label: t.email,
          type: "email",
          required: true,
          placeholder: t.emailExample,
        },
      ]}
      labels={t.labels}
      onSubmit={async () => {
        await pause()
        attempts.current += 1
        if (attempts.current % 2) throw new Error("The server is not available")
      }}
    >
      {t.failing}
    </ContactPopover>
  )
}
