"use client"

import { useLinkStatus } from "next/link"
import { useLocale } from "next-intl"
import type { ComponentProps } from "react"
import { createPortal } from "react-dom"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

function DocsLinkStatus() {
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

export function DocsLink({
  children,
  className,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={cn("cursor-pointer", className)}>
      {children}
      <DocsLinkStatus />
    </Link>
  )
}
