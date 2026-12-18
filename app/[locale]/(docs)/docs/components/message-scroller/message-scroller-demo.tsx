"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/registry/gooseui/ui/button"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerJump,
  MessageScrollerViewport,
  useMessageScroller,
} from "@/registry/gooseui/ui/message-scroller"

function HistoryButton({ ru }: { ru: boolean }) {
  const { scrollToMessage } = useMessageScroller()
  return (
    <Button
      variant="outline"
      type="button"
      className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-muted"
      onClick={() => scrollToMessage("message-4")}
    >
      {ru ? "К сообщению 5" : "Go to message 5"}
    </Button>
  )
}

function FollowStatus({ ru }: { ru: boolean }) {
  const { isAtBottom } = useMessageScroller()
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {isAtBottom
        ? ru
          ? "Автопрокрутка включена"
          : "Following new messages"
        : ru
          ? "Вы читаете историю"
          : "Reading earlier messages"}
    </p>
  )
}

export function MessageScrollerDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [messages, setMessages] = useState(
    Array.from({ length: 12 }, (_, i) => ({
      id: `message-${i}`,
      text: `${ru ? "Сообщение" : "Message"} ${i + 1}`,
    })),
  )
  const [older, setOlder] = useState(0)
  const [streaming, setStreaming] = useState(false)
  const streamTimer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (streamTimer.current !== null)
        window.clearInterval(streamTimer.current)
    },
    [],
  )

  const startStream = () => {
    const target = messages.at(-1)?.id
    if (!target || streamTimer.current !== null) return
    const fragments = ru
      ? [
          "Продолжаю ответ.",
          "Текст появляется по частям.",
          "Чат следует за ним, пока вы внизу.",
        ]
      : [
          "Continuing the reply.",
          "The text arrives in chunks.",
          "The chat follows it while you are at the bottom.",
        ]
    const next = fragments[Symbol.iterator]()
    setStreaming(true)
    streamTimer.current = window.setInterval(() => {
      const { value, done } = next.next()
      if (done) {
        if (streamTimer.current !== null)
          window.clearInterval(streamTimer.current)
        streamTimer.current = null
        setStreaming(false)
        return
      }
      setMessages((rows) =>
        rows.map((row) =>
          row.id === target ? { ...row, text: `${row.text} ${value}` } : row,
        ),
      )
    }, 180)
  }
  const button =
    "cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-muted"
  return (
    <div className="w-full max-w-xl space-y-3">
      <p className="text-sm text-muted-foreground">
        {ru
          ? "Прокрутите чат вверх и добавьте сообщение. Вы останетесь на том же месте."
          : "Scroll up and add a message to see the chat keep your reading position."}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() =>
            setMessages((rows) => [
              ...rows,
              {
                id: `new-${rows.length}`,
                text: ru ? "Новое сообщение" : "New message",
              },
            ])
          }
        >
          {ru ? "Добавить сообщение" : "Add message"}
        </Button>
        <Button
          variant="outline"
          type="button"
          className={button}
          disabled={streaming}
          onClick={startStream}
        >
          {ru ? "Допечатать ответ" : "Stream a reply"}
        </Button>
        <Button
          variant="outline"
          type="button"
          className={button}
          onClick={() => {
            setMessages((rows) => [
              {
                id: `older-${older}`,
                text: ru ? "Предыдущее сообщение" : "Earlier message",
              },
              ...rows,
            ])
            setOlder((value) => value + 1)
          }}
        >
          {ru ? "Подгрузить историю" : "Load earlier messages"}
        </Button>
      </div>
      <MessageScroller className="space-y-2">
        <FollowStatus ru={ru} />
        <MessageScrollerViewport
          aria-label={ru ? "История переписки" : "Conversation history"}
          className="h-64"
        >
          <MessageScrollerContent>
            {messages.map((message) => (
              <div
                key={message.id}
                data-message-id={message.id}
                className="rounded-lg bg-muted p-3 text-sm"
              >
                {message.text}
              </div>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <div className="flex flex-wrap items-end gap-2">
          <MessageScrollerJump>
            {ru ? "К последнему сообщению" : "Jump to latest"}
          </MessageScrollerJump>
          <HistoryButton ru={ru} />
        </div>
      </MessageScroller>
    </div>
  )
}
