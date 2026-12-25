"use client"

import { useLinkStatus } from "next/link"
import { useLocale } from "next-intl"
import { createNavigation } from "next-intl/navigation"
import { type ComponentProps, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { routing } from "./routing"

const { Link: IntlLink } = createNavigation(routing)

/** Полоса вверху окна, пока открывается страница по ссылке */
function LinkStatus() {
  const { pending } = useLinkStatus()
  const locale = useLocale()

  if (!pending) return null

  return createPortal(
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-primary motion-safe:animate-pulse"
    >
      <span className="sr-only">
        {locale === "ru" ? "Открываем страницу…" : "Opening page…"}
      </span>
    </div>,
    document.body,
  )
}

/** Столько мышь стоит на ссылке, прежде чем страница начнёт загружаться */
const HOVER_DELAY = 65

/**
 * Ссылка сайта. Загружает страницу заранее, когда мышь остановилась на ссылке или на неё
 * перешли с клавиатуры, а не когда она видна: в меню документации видны сразу десятки ссылок.
 * Касание не считается: до нажатия мало времени, лишние запросы только мешают странице.
 * prefetch="auto" включает загрузку по видимости для вероятного следующего шага.
 */
export function Link({
  children,
  prefetch,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  ...props
}: ComponentProps<typeof IntlLink>) {
  const [intent, setIntent] = useState(false)
  const hover = useRef<ReturnType<typeof setTimeout>>(undefined)

  return (
    <IntlLink
      {...props}
      prefetch={prefetch ?? (intent ? "auto" : false)}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch")
          hover.current = setTimeout(() => setIntent(true), HOVER_DELAY)
        onPointerEnter?.(event)
      }}
      onPointerLeave={(event) => {
        clearTimeout(hover.current)
        onPointerLeave?.(event)
      }}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) setIntent(true)
        onFocus?.(event)
      }}
    >
      {children}
      <LinkStatus />
    </IntlLink>
  )
}
