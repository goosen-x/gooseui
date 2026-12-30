"use client"

import { Menu, RotateCcw } from "lucide-react"
import { type ReactNode, useSyncExternalStore } from "react"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { AnnouncementBar } from "@/registry/gooseui/ui/announcement-bar"
import { Button } from "@/registry/gooseui/ui/button"
import { content } from "./announcement-bar-content"

type DemoProps = { locale: Locale }

// The sale always ends in two days and a bit. This page is built once, so the
// server sends a far date: a real one would soon look expired to the bar.
const LENGTH = ((2 * 24 + 14) * 60 + 9) * 60_000
const FAR = Date.UTC(2100, 0)
let deadline = 0
const never = () => () => {}
const useDemoDeadline = () =>
  useSyncExternalStore(
    never,
    () => (deadline ||= Date.now() + LENGTH),
    () => FAR,
  )

/** The bar listens to the storage event of other tabs, here it comes from this one */
function showAgain(storageKey: string) {
  try {
    localStorage.removeItem(storageKey)
  } catch {
    // Storage is blocked: nothing was saved
  }
  window.dispatchEvent(new StorageEvent("storage", { key: storageKey }))
}

function FakePage({ rows = 1 }: { rows?: number }) {
  return (
    <div aria-hidden className="space-y-3 p-6">
      <div className="h-4 w-1/3 rounded bg-muted" />
      <div className="h-3 w-2/3 rounded bg-muted/70" />
      <div className="h-3 w-1/2 rounded bg-muted/70" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid grid-cols-3 gap-3 pt-3">
          <div className="h-20 rounded-lg bg-muted/60" />
          <div className="h-20 rounded-lg bg-muted/60" />
          <div className="h-20 rounded-lg bg-muted/60" />
        </div>
      ))}
    </div>
  )
}

function Frame({
  locale,
  storageKey,
  children,
}: DemoProps & { storageKey?: string; children: ReactNode }) {
  const t = content[locale]
  return (
    <div className="w-full space-y-3">
      {children}
      {storageKey && (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={() => showAgain(storageKey)}
          >
            <RotateCcw aria-hidden />
            {t.showAgain}
          </Button>
        </div>
      )}
    </div>
  )
}

const page = "h-56 overflow-hidden rounded-lg border bg-background"

export function AnnouncementBarSaleDemo({ locale }: DemoProps) {
  const t = content[locale]
  const endsAt = useDemoDeadline()
  return (
    <Frame locale={locale} storageKey="gooseui-demo-bar-sale">
      <div className={page}>
        <AnnouncementBar
          badge="−30%"
          endsAt={endsAt}
          action={
            <button type="button" onClick={() => customToast.info(t.saleClick)}>
              {t.saleAction}
            </button>
          }
          storageKey="gooseui-demo-bar-sale"
          labels={t.labels}
        >
          {t.sale}
        </AnnouncementBar>
        <FakePage />
      </div>
    </Frame>
  )
}

export function AnnouncementBarLinkDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <Frame locale={locale}>
      <div className={page}>
        <AnnouncementBar href="#examples" labels={t.labels}>
          {t.news}
        </AnnouncementBar>
        <FakePage />
      </div>
    </Frame>
  )
}

export function AnnouncementBarNoticeDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <Frame locale={locale} storageKey="gooseui-demo-bar-notice">
      <div className={page}>
        <AnnouncementBar
          tone="muted"
          storageKey="gooseui-demo-bar-notice"
          labels={t.labels}
        >
          {t.notice} <a href="#examples">{t.noticeLink}</a>
        </AnnouncementBar>
        <FakePage />
      </div>
    </Frame>
  )
}

function DemoHeader({ locale }: DemoProps) {
  const t = content[locale]
  const click = () => customToast.info(t.demoItem)
  return (
    <header className="flex h-14 items-center gap-2 border-b bg-background px-4">
      <DemoLogo className="size-6" />
      <span className="me-4 font-semibold">Arkelmo</span>
      <nav className="hidden flex-1 items-center md:flex">
        {t.headerNav.map((item) => (
          <Button key={item} variant="ghost" size="sm" onClick={click}>
            {item}
          </Button>
        ))}
      </nav>
      <Button
        size="sm"
        variant="outline"
        className="hidden md:inline-flex"
        onClick={click}
      >
        {t.headerSignIn}
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label={t.menu}
        className="ms-auto md:hidden"
        onClick={click}
      >
        <Menu aria-hidden />
      </Button>
    </header>
  )
}

export function AnnouncementBarHeaderDemo({ locale }: DemoProps) {
  const t = content[locale]
  return (
    <Frame locale={locale} storageKey="gooseui-demo-bar-header">
      <section
        aria-label={t.page}
        tabIndex={0}
        className={cn(
          page,
          "h-72 overflow-y-auto outline-none [scrollbar-width:thin] focus-visible:ring-[3px] focus-visible:ring-ring/50",
        )}
      >
        <div className="sticky top-0 z-10">
          <AnnouncementBar
            tone="inverted"
            badge={t.new}
            href="#examples"
            storageKey="gooseui-demo-bar-header"
            labels={t.labels}
          >
            {t.header}
          </AnnouncementBar>
          <DemoHeader locale={locale} />
        </div>
        <FakePage rows={3} />
      </section>
    </Frame>
  )
}

export function AnnouncementBarTonesDemo({ locale }: DemoProps) {
  const t = content[locale]
  const bars = [
    { tone: "accent", text: t.tones.accent },
    { tone: "muted", text: t.tones.muted },
    { tone: "inverted", text: t.tones.inverted },
    { accentColor: "var(--destructive)", text: t.tones.custom },
  ] as const
  return (
    <div className="w-full space-y-3">
      {bars.map(({ text, ...bar }) => (
        <div key={text} className="overflow-hidden rounded-lg">
          <AnnouncementBar badge={t.new} labels={t.labels} {...bar}>
            {text}
          </AnnouncementBar>
        </div>
      ))}
    </div>
  )
}
