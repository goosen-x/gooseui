"use client"

import { ArrowUp, SmilePlus } from "lucide-react"
import {
  type FormEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { DemoAvatar } from "@/components/docs/demo-avatar"
import { cn } from "@/lib/utils"
import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReaction,
  BubbleReactions,
} from "@/registry/gooseui/ui/bubble"
import { Button } from "@/registry/gooseui/ui/button"
import { Input } from "@/registry/gooseui/ui/input"
import { MessageAvatar } from "@/registry/gooseui/ui/message"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

const reactionOptions = [
  { emoji: "👍", en: "Like", ru: "Нравится" },
  { emoji: "❤️", en: "Love", ru: "Супер" },
  { emoji: "😂", en: "Funny", ru: "Смешно" },
  { emoji: "🎉", en: "Celebrate", ru: "Ура" },
] as const

const reactionEntry = `
@keyframes gooseui-demo-reaction-in {
  from { opacity: 0; transform: translateY(.1875rem) scale(.8); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@media (prefers-reduced-motion: no-preference) {
  [data-bubble-demo-reaction] { animation: gooseui-demo-reaction-in 200ms ease-out 60ms both; }
}
`

function MessageBubble({
  text,
  number,
  ru,
  interactive,
  outgoing = false,
  initialLikes = 0,
}: {
  text: string
  number: number
  ru: boolean
  interactive: boolean
  outgoing?: boolean
  initialLikes?: number
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const pickerTrigger = useRef<HTMLButtonElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const previousWidth = useRef<number | null>(null)
  const widthAnimation = useRef<Animation | null>(null)
  const pickerLabel = ru
    ? `Добавить реакцию к сообщению ${number}`
    : `Add reaction to message ${number}`
  const reactions = reactionOptions.map((option) => {
    const pressed = selected[option.emoji] ?? false
    const count = (option.emoji === "👍" ? initialLikes : 0) + Number(pressed)
    return { ...option, count, pressed }
  })
  const applied = reactions.filter(({ count }) => count > 0)

  useLayoutEffect(() => {
    const node = bubble.current
    const from = previousWidth.current
    if (!node || from === null) return

    previousWidth.current = null
    widthAnimation.current?.cancel()
    if (
      typeof node.animate !== "function" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return

    const to = node.getBoundingClientRect().width
    if (Math.abs(to - from) < 1) return

    const rem = Number.parseFloat(
      getComputedStyle(document.documentElement).fontSize,
    )
    const animation = node.animate(
      { inlineSize: [`${from / rem}rem`, `${to / rem}rem`] },
      { duration: 240, easing: "ease-out" },
    )
    widthAnimation.current = animation
    animation.onfinish = () => {
      if (widthAnimation.current === animation) widthAnimation.current = null
    }
  }, [selected])

  function reactionButton(
    reaction: (typeof reactions)[number],
    inPicker: boolean,
  ) {
    const { emoji, count, pressed } = reaction
    return (
      <BubbleReaction
        key={emoji}
        aria-label={`${emoji} ${reaction[ru ? "ru" : "en"]} ${count}`}
        className="shrink-0 px-1.5 focus-visible:-outline-offset-2 sm:px-2"
        pressed={pressed}
        onPressedChange={(active) => {
          previousWidth.current =
            bubble.current?.getBoundingClientRect().width ?? null
          if (!inPicker && !active && count === 1)
            pickerTrigger.current?.focus()
          setSelected((current) => ({ ...current, [emoji]: active }))
        }}
      >
        <span aria-hidden="true" className="inline-flex items-center gap-0.5">
          {emoji}
          <SlidingNumber value={count} />
        </span>
      </BubbleReaction>
    )
  }

  return (
    <Bubble
      ref={bubble}
      align={outgoing ? "end" : "start"}
      variant={outgoing ? "default" : "secondary"}
      className="relative max-w-[min(90%,calc(100%_-_2rem))] px-3 sm:px-4"
    >
      <BubbleContent className="[overflow-wrap:anywhere]">{text}</BubbleContent>
      {applied.length > 0 && (
        <BubbleReactions
          className="mt-2 flex-nowrap gap-1"
          role="group"
          aria-label={
            ru
              ? `Реакции к сообщению ${number}`
              : `Reactions to message ${number}`
          }
        >
          {applied.map((reaction) => (
            <span
              key={reaction.emoji}
              className="inline-flex"
              data-bubble-demo-reaction={
                reaction.emoji !== "👍" || initialLikes === 0 ? "" : undefined
              }
            >
              {reactionButton(reaction, false)}
            </span>
          ))}
        </BubbleReactions>
      )}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            ref={pickerTrigger}
            type="button"
            disabled={!interactive}
            size="icon"
            variant="ghost"
            className={cn(
              "absolute top-1/2 size-7 -translate-y-1/2 rounded-full text-muted-foreground motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
              outgoing ? "end-full me-1" : "start-full ms-1",
            )}
            aria-label={pickerLabel}
          >
            <SmilePlus className="size-4" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align={outgoing ? "end" : "start"}
          className="w-max max-w-[calc(100dvw-2rem)] rounded-full p-1.5"
          aria-label={pickerLabel}
        >
          <div className="flex gap-1">
            {reactions.map((reaction) => reactionButton(reaction, true))}
          </div>
        </PopoverContent>
      </Popover>
    </Bubble>
  )
}

export function BubbleDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [interactive, setInteractive] = useState(false)
  const [draft, setDraft] = useState("")
  const [messages, setMessages] = useState<{ id: number; text: string }[]>([])
  const sendLabel = ru ? "Отправить сообщение" : "Send message"
  const inputLabel = ru ? "Сообщение" : "Message"

  // The native popover must wait until its React reaction controls are ready.
  useEffect(() => setInteractive(true), [])

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { id: current.length + 4, text }])
    setDraft("")
    event.currentTarget.querySelector("input")?.focus()
  }

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs">
      <style href="gooseui-demo-reaction-entry" precedence="default">
        {reactionEntry}
      </style>
      <div className="flex items-center gap-3 border-b px-5 py-4">
        <MessageAvatar>
          <DemoAvatar person="anna-novak" />
        </MessageAvatar>
        <div>
          <p className="text-sm font-medium">
            {ru ? "Анна Новикова" : "Anna Novak"}
          </p>
          <p className="text-xs text-muted-foreground">
            {ru ? "Дизайнер продукта" : "Product designer"}
          </p>
        </div>
      </div>
      <BubbleGroup
        className="p-4 sm:p-6"
        role="log"
        aria-label={ru ? "Переписка" : "Conversation"}
      >
        <p className="mb-1 text-center text-xs text-muted-foreground">
          {ru ? "Сегодня, 10:42" : "Today, 10:42"}
        </p>
        <MessageBubble
          number={1}
          ru={ru}
          interactive={interactive}
          text={
            ru
              ? "Привет! Обновила макет главной. Посмотришь перед встречей?"
              : "Hi! I updated the homepage design. Could you take a look before our meeting?"
          }
        />
        <MessageBubble
          number={2}
          ru={ru}
          interactive={interactive}
          outgoing
          text={
            ru
              ? "Конечно. Новый первый экран стал гораздо понятнее."
              : "Absolutely. The new hero makes the story much clearer."
          }
        />
        <MessageBubble
          number={3}
          ru={ru}
          interactive={interactive}
          initialLikes={1}
          text={
            ru
              ? "Спасибо! Тогда обсудим оставшиеся детали в 14:00."
              : "Thanks! Let’s go through the remaining details at 2 pm."
          }
        />
        <p className="text-end text-xs text-muted-foreground">
          {ru ? "Прочитано в 10:44" : "Seen at 10:44"}
        </p>
        {messages.length > 0 && (
          <BubbleGroup connected>
            {messages.map(({ id, text }) => (
              <MessageBubble
                key={id}
                text={text}
                number={id}
                ru={ru}
                interactive={interactive}
                outgoing
              />
            ))}
          </BubbleGroup>
        )}
      </BubbleGroup>
      <form className="flex items-center gap-2 border-t p-4" onSubmit={send}>
        <Input
          aria-label={inputLabel}
          placeholder={ru ? "Написать сообщение…" : "Write a message…"}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button
          type="submit"
          size="icon"
          aria-label={sendLabel}
          disabled={!draft.trim()}
          className="rounded-full motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
        >
          <ArrowUp aria-hidden="true" />
        </Button>
      </form>
    </div>
  )
}
