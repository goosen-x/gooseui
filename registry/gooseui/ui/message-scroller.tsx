"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type ScrollerContext = {
  viewport: React.RefObject<HTMLDivElement | null>
  content: React.RefObject<HTMLDivElement | null>
  isAtBottom: boolean
  scrollToLatest: () => void
  scrollToMessage: (id: string) => boolean
}
const Context = React.createContext<ScrollerContext | null>(null)

const STYLES = `
[data-slot="message-scroller-content"] > [data-message-id] {
  transition: opacity 180ms ease-out;
}
@starting-style {
  [data-slot="message-scroller-content"] > [data-message-id] { opacity: .5; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="message-scroller-content"] > [data-message-id] { transition: none; }
}
`

export function useMessageScroller() {
  const context = React.useContext(Context)
  if (!context) throw new Error("MessageScroller parts require MessageScroller")
  return context
}

export interface MessageScrollerProps extends React.ComponentProps<"div"> {
  /** auto starts at the latest message; never starts at the beginning. */
  initialFollow?: "auto" | "never"
}

export function MessageScroller({
  initialFollow = "auto",
  className,
  children,
  ...props
}: MessageScrollerProps) {
  const viewport = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const following = React.useRef(initialFollow === "auto")
  const [isAtBottom, setIsAtBottom] = React.useState(initialFollow === "auto")
  const refresh = React.useRef<() => void>(() => {})
  const jumpFrame = React.useRef(0)
  const jump = React.useCallback(
    (el: HTMLDivElement, destination: () => number | null) => {
      cancelAnimationFrame(jumpFrame.current)
      jumpFrame.current = 0
      const getTop = () => {
        const top = destination()
        return top === null
          ? null
          : Math.max(0, Math.min(top, el.scrollHeight - el.clientHeight))
      }
      const top = getTop()
      if (top === null) return
      const start = el.scrollTop
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
      if (Math.abs(top - start) < 1 || reduceMotion.matches) {
        el.scrollTo({ top, behavior: "instant" })
        refresh.current()
        return
      }

      following.current = false
      const started = performance.now()
      const move = (now: number) => {
        const next = getTop()
        const progress = reduceMotion.matches
          ? 1
          : Math.max(0, Math.min(1, (now - started) / 360))
        if (next !== null) {
          const eased = 1 - (1 - progress) ** 3
          el.scrollTo({
            top: start + (next - start) * eased,
            behavior: "instant",
          })
        }
        if (next !== null && progress < 1) {
          jumpFrame.current = requestAnimationFrame(move)
        } else {
          jumpFrame.current = 0
          refresh.current()
        }
      }
      jumpFrame.current = requestAnimationFrame(move)
    },
    [],
  )
  const scrollToLatest = React.useCallback(() => {
    const el = viewport.current
    if (el) jump(el, () => el.scrollHeight)
  }, [jump])
  const scrollToMessage = React.useCallback(
    (id: string) => {
      const el = viewport.current
      const target = Array.from(
        content.current?.querySelectorAll<HTMLElement>("[data-message-id]") ??
          [],
      ).find((node) => node.dataset.messageId === id)
      if (!el || !target) return false
      jump(el, () =>
        content.current?.contains(target)
          ? el.scrollTop +
            target.getBoundingClientRect().top -
            el.getBoundingClientRect().top -
            el.clientTop
          : null,
      )
      return true
    },
    [jump],
  )

  React.useLayoutEffect(() => {
    const el = viewport.current
    const body = content.current
    if (!el || !body) return
    let frame = 0
    let anchor: { node: HTMLElement; top: number } | undefined
    const capture = () => {
      const top = el.getBoundingClientRect().top + el.clientTop
      const node = Array.from(
        body.querySelectorAll<HTMLElement>("[data-message-id]"),
      ).find((node) => node.getBoundingClientRect().bottom > top)
      anchor = node
        ? { node, top: node.getBoundingClientRect().top - top }
        : undefined
    }
    const atBottom = () =>
      el.scrollHeight - el.clientHeight - el.scrollTop <= 24
    const onScroll = () => {
      const pinned = atBottom()
      setIsAtBottom(pinned)
      if (jumpFrame.current) return
      following.current = pinned
      capture()
    }
    refresh.current = onScroll
    const interrupt = () => {
      if (!jumpFrame.current) return
      cancelAnimationFrame(jumpFrame.current)
      jumpFrame.current = 0
      onScroll()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      )
        interrupt()
    }
    const measure = () => {
      frame = 0
      if (jumpFrame.current) return
      if (following.current)
        el.scrollTo({ top: el.scrollHeight, behavior: "instant" })
      else if (anchor && body.contains(anchor.node)) {
        const delta =
          anchor.node.getBoundingClientRect().top -
          el.getBoundingClientRect().top -
          el.clientTop -
          anchor.top
        if (delta)
          el.scrollTo({ top: el.scrollTop + delta, behavior: "instant" })
      }
      // A mutation must not re-enable following while someone is reading history.
      setIsAtBottom(atBottom())
      capture()
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    if (following.current)
      el.scrollTo({ top: el.scrollHeight, behavior: "instant" })
    capture()
    setIsAtBottom(atBottom())
    el.addEventListener("scroll", onScroll, { passive: true })
    el.addEventListener("wheel", interrupt, { passive: true })
    el.addEventListener("pointerdown", interrupt, { passive: true })
    el.addEventListener("keydown", onKeyDown)
    const resize = new ResizeObserver(schedule)
    resize.observe(body)
    resize.observe(el)
    const mutation = new MutationObserver(schedule)
    mutation.observe(body, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(jumpFrame.current)
      jumpFrame.current = 0
      resize.disconnect()
      mutation.disconnect()
      el.removeEventListener("scroll", onScroll)
      el.removeEventListener("wheel", interrupt)
      el.removeEventListener("pointerdown", interrupt)
      el.removeEventListener("keydown", onKeyDown)
      refresh.current = () => {}
    }
  }, [])

  const context = React.useMemo(
    () => ({ viewport, content, isAtBottom, scrollToLatest, scrollToMessage }),
    [isAtBottom, scrollToLatest, scrollToMessage],
  )
  return (
    <Context.Provider value={context}>
      <style href="gooseui-message-scroller" precedence="default">
        {STYLES}
      </style>
      <div
        data-slot="message-scroller"
        className={cn("relative min-w-0", className)}
        {...props}
      >
        {children}
      </div>
    </Context.Provider>
  )
}

export function MessageScrollerViewport({
  className,
  style,
  ref,
  "aria-label": label = "Messages",
  ...props
}: React.ComponentProps<"div">) {
  const { viewport } = useMessageScroller()
  React.useImperativeHandle(ref, () => viewport.current as HTMLDivElement)
  return (
    <div
      {...props}
      ref={viewport}
      role="region"
      aria-label={label}
      tabIndex={0}
      data-slot="message-scroller-viewport"
      className={cn(
        "h-80 overflow-y-auto overscroll-contain rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      style={{ ...style, overflowAnchor: "none" }}
    />
  )
}

export function MessageScrollerContent({
  className,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const { content } = useMessageScroller()
  React.useImperativeHandle(ref, () => content.current as HTMLDivElement)
  return (
    <div
      {...props}
      ref={content}
      data-slot="message-scroller-content"
      className={cn("flex min-h-full flex-col gap-3 p-4", className)}
    />
  )
}

export function MessageScrollerJump({
  className,
  onClick,
  children = "Jump to latest",
  ...props
}: React.ComponentProps<"button">) {
  const { scrollToLatest, isAtBottom } = useMessageScroller()
  return (
    <button
      type="button"
      data-slot="message-scroller-jump"
      data-at-bottom={isAtBottom}
      className={cn(
        "mt-3 cursor-pointer rounded-md border bg-background px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) scrollToLatest()
      }}
    >
      {children}
    </button>
  )
}
