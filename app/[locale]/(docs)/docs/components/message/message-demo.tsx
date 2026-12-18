"use client"

import { Bookmark, CheckCheck } from "lucide-react"
import { useState } from "react"
import { DemoAvatar } from "@/components/docs/demo-avatar"
import {
  Message,
  MessageAction,
  MessageActions,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/registry/gooseui/ui/message"

export function MessageDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [saved, setSaved] = useState(false)
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <div className="border-b px-5 py-4">
        <p className="text-sm font-semibold">
          {ru ? "Обсуждение проекта" : "Project discussion"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {ru
            ? "Обновления команды в одном месте"
            : "A shared space for team updates"}
        </p>
      </div>
      <div className="space-y-6 p-4 sm:p-6">
        <Message>
          <MessageAvatar>
            <DemoAvatar person="anna-novak" />
          </MessageAvatar>
          <div className="flex-1">
            <MessageHeader>
              <MessageAuthor>
                {ru ? "Анна Новикова" : "Anna Novak"}
              </MessageAuthor>
              <time
                className="text-xs text-muted-foreground"
                dateTime="2026-12-13T10:42:00Z"
              >
                10:42
              </time>
            </MessageHeader>
            <MessageContent>
              {ru
                ? "Макеты готовы к разработке. Добавила состояния загрузки и комментарии к мобильной версии."
                : "The designs are ready for development. I added loading states and notes for the mobile layout."}
            </MessageContent>
            <MessageFooter>
              <MessageActions>
                <MessageAction
                  aria-label={
                    ru ? "Сохранить сообщение Анны" : "Save Anna’s message"
                  }
                  aria-pressed={saved}
                  onClick={() => setSaved(!saved)}
                >
                  <Bookmark
                    aria-hidden="true"
                    className="size-3.5"
                    fill={saved ? "currentColor" : "none"}
                  />
                  {saved
                    ? ru
                      ? "Сохранено"
                      : "Saved"
                    : ru
                      ? "Сохранить"
                      : "Save"}
                </MessageAction>
              </MessageActions>
              <span role="status" className="sr-only">
                {saved ? (ru ? "В закладках" : "Added to bookmarks") : ""}
              </span>
            </MessageFooter>
          </div>
        </Message>
        <Message>
          <MessageAvatar>
            <DemoAvatar person="mark-kim" />
          </MessageAvatar>
          <div className="flex-1">
            <MessageHeader>
              <MessageAuthor>{ru ? "Марк Ким" : "Mark Kim"}</MessageAuthor>
              <time
                className="text-xs text-muted-foreground"
                dateTime="2026-12-13T10:46:00Z"
              >
                10:46
              </time>
            </MessageHeader>
            <MessageContent>
              {ru
                ? "Спасибо! Возьму в работу сегодня. Если появятся вопросы — напишу здесь."
                : "Thanks! I’ll pick this up today and leave any questions here."}
            </MessageContent>
            <MessageFooter>
              <CheckCheck aria-hidden="true" className="size-3.5" />
              {ru ? "Прочитано командой" : "Seen by the team"}
            </MessageFooter>
          </div>
        </Message>
      </div>
    </div>
  )
}
