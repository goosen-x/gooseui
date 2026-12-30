"use client"

import { Info, TriangleAlert } from "lucide-react"
import { useLocale } from "next-intl"
import { useState } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"
import { Button } from "@/registry/gooseui/ui/button"

const en = {
  storageTitle: "The storage is almost full, backups may stop on Friday",
  storageText: "92% of 500 GB is in use.",
  freeUp: "Free up space",
  freed: "Space is free again",
  workTitle: "Planned maintenance on Sunday",
  workText: "The dashboard is read-only from 02:00 to 03:00 UTC.",
  failedTitle: "Payment failed",
  failedText: "Your card was declined. Check the card details and try again.",
  pay: "Pay",
  hide: "Hide the message",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    storageTitle:
      "Хранилище почти заполнено, в пятницу резервные копии могут остановиться",
    storageText: "Занято 92% из 500 ГБ.",
    freeUp: "Освободить место",
    freed: "Место освобождено",
    workTitle: "Плановые работы в воскресенье",
    workText: "С 02:00 до 03:00 UTC панель доступна только для чтения.",
    failedTitle: "Платёж не прошёл",
    failedText:
      "Банк отклонил карту. Проверьте данные карты и попробуйте ещё раз.",
    pay: "Оплатить",
    hide: "Скрыть сообщение",
  },
}

/** The same alert twice: the action follows the width of the alert. */
export function AlertActionDemo() {
  const t = content[useLocale() as Locale]
  return (
    <div className="grid w-full justify-items-center gap-4">
      {["max-w-xl", "max-w-72"].map((width) => (
        <Alert key={width} variant="warning" role="note" className={width}>
          <TriangleAlert />
          <AlertTitle>{t.storageTitle}</AlertTitle>
          <AlertDescription>{t.storageText}</AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() => customToast.success(t.freed)}
            >
              {t.freeUp}
            </Button>
          </AlertAction>
        </Alert>
      ))}
    </div>
  )
}

/** A static notice next to a message that appears after a click. */
export function AlertRoleDemo() {
  const t = content[useLocale() as Locale]
  const [failed, setFailed] = useState(false)
  return (
    <div className="grid w-full max-w-md gap-4">
      <Alert role="note" variant="info">
        <Info />
        <AlertTitle>{t.workTitle}</AlertTitle>
        <AlertDescription>{t.workText}</AlertDescription>
      </Alert>
      {failed && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>{t.failedTitle}</AlertTitle>
          <AlertDescription>{t.failedText}</AlertDescription>
        </Alert>
      )}
      <Button
        size="sm"
        variant="outline"
        className="justify-self-start"
        onClick={() => setFailed(!failed)}
      >
        {failed ? t.hide : t.pay}
      </Button>
    </div>
  )
}
