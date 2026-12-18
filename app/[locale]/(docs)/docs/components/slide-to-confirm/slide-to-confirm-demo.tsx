"use client"

import { useLocale } from "next-intl"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import { SlideToConfirm } from "@/registry/gooseui/ui/slide-to-confirm"

const en = {
  confirm: "Slide to confirm",
  confirmed: "Confirmed",
  send: "Slide to send",
  sent: "Request sent",
  sentToast: "Request sent",
  pay: "Slide to pay",
  paid: "Paid",
  failToast: "Payment declined, try again",
  low: "A short slide is enough",
  disabled: "Unavailable",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    confirm: "Сдвиньте для подтверждения",
    confirmed: "Подтверждено",
    send: "Сдвиньте, чтобы отправить",
    sent: "Заявка отправлена",
    sentToast: "Заявка отправлена",
    pay: "Сдвиньте для оплаты",
    paid: "Оплачено",
    failToast: "Платёж отклонён, попробуйте ещё раз",
    low: "Хватит короткого движения",
    disabled: "Недоступно",
  },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function SlideToConfirmDemo() {
  const t = content[useLocale() as Locale]
  return (
    <SlideToConfirm
      label={t.confirm}
      completedLabel={t.confirmed}
      resetAfter={1500}
    />
  )
}

/** onComplete returns a promise: spinner until it resolves. */
export function SlideToConfirmAsyncDemo() {
  const t = content[useLocale() as Locale]
  return (
    <SlideToConfirm
      label={t.send}
      completedLabel={t.sent}
      resetAfter={2000}
      onComplete={async () => {
        await wait(2000)
        customToast.success(t.sentToast)
      }}
    />
  )
}

/** A rejected promise slides the handle back. */
export function SlideToConfirmErrorDemo() {
  const t = content[useLocale() as Locale]
  return (
    <SlideToConfirm
      label={t.pay}
      completedLabel={t.paid}
      onComplete={async () => {
        await wait(1500)
        customToast.error(t.failToast)
        throw new Error("declined")
      }}
    />
  )
}

export function SlideToConfirmStatesDemo() {
  const t = content[useLocale() as Locale]
  return (
    <div className="flex flex-col items-center gap-4">
      <SlideToConfirm label={t.low} threshold="low" resetAfter={1500} />
      <SlideToConfirm label={t.disabled} disabled />
    </div>
  )
}

export function SlideToConfirmRtlDemo() {
  return (
    <div dir="rtl">
      <SlideToConfirm
        label="החליקו לאישור"
        completedLabel="אושר"
        resetAfter={1500}
      />
    </div>
  )
}
