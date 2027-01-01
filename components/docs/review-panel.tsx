"use client"

import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Minus,
  Pencil,
  Trash2,
} from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useTransition,
} from "react"
import { BLOCK_ITEMS, isDraftBlock } from "@/lib/config/blocks-registry"
import {
  docsNavigation,
  groupNavItems,
  navTitle,
} from "@/lib/config/docs-navigation"
import { PREVIEW } from "@/lib/config/features"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/registry/gooseui/ui/collapsible"
import { Form } from "@/registry/gooseui/ui/form"
import { Kbd } from "@/registry/gooseui/ui/kbd"
import { Label } from "@/registry/gooseui/ui/label"
import { Textarea } from "@/registry/gooseui/ui/textarea"
import drafts from "@/registry.drafts.json"
import { type ReviewChecks, ReviewDetails } from "./review-checks"

import { ReviewStatusDot } from "./review-status-dot"

type Action = "accepted" | "revise" | "delete"
type Data = ReviewChecks & {
  decisions: { items: Record<string, { status: Action | ""; comment: string }> }
}
type Mode = "review" | "revise" | "delete" | "queue"

const previewKey = "gooseui.preview.review.v1"
function previewDecisions(): Data["decisions"] {
  const saved = sessionStorage.getItem(previewKey)
  return saved ? JSON.parse(saved) : { items: {} }
}

async function saveDecision(
  slug: string,
  status: Action,
  comment: string,
): Promise<Data["decisions"]> {
  if (PREVIEW) {
    const decisions = previewDecisions()
    decisions.items[slug] = { status, comment }
    sessionStorage.setItem(previewKey, JSON.stringify(decisions))
    return decisions
  }
  const response = await fetch("/review/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug, status, comment }),
  })
  if (!response.ok) throw new Error()
  return (await response.json()).decisions
}

const componentItems = docsNavigation
  .filter((section) =>
    ["components", "effects", "hooks"].includes(section.slug),
  )
  .flatMap((section) => {
    const visible = section.items.filter(
      (item) =>
        !item.isComingSoon &&
        item.isDraft &&
        (!PREVIEW || drafts.items.some((draft) => draft.name === item.slug)),
    )
    return section.groups
      ? groupNavItems(visible, section.groups).flatMap((group) => group.items)
      : visible
  })
const items = [
  ...componentItems,
  ...BLOCK_ITEMS.filter((block) => isDraftBlock(block.slug)).map((block) => ({
    slug: block.slug,
    title: block.name,
    href: `/docs/blocks/${block.category}/${block.slug}`,
  })),
]
type Item = (typeof items)[number]

const smallIcon = "size-8 shrink-0 text-muted-foreground"
const action = "h-10 min-w-0 gap-1.5 px-2 text-[0.8125rem] has-[>svg]:px-2"
const keyHint =
  "hidden h-4 min-w-4 rounded-sm border-current/20 bg-transparent px-1 text-[0.6875rem] text-inherit shadow-none opacity-80 @[20rem]:inline-flex"

export default function ReviewPanel() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const path = pathname.replace(/^\/(ru|en)(?=\/)/, "")
  const item = items.find((entry) => entry.href === path)
  if (!item) return null
  return (
    <DraftReview
      key={pathname}
      item={item}
      locale={pathname.startsWith("/ru/") ? "ru" : "en"}
      collapsed={collapsed}
      onCollapse={setCollapsed}
    />
  )
}

function DraftReview({
  item,
  locale,
  collapsed,
  onCollapse,
}: {
  item: Item
  locale: "ru" | "en"
  collapsed: boolean
  onCollapse: (value: boolean) => void
}) {
  const router = useRouter()
  const [data, setData] = useState<Data>()
  const [mode, setMode] = useState<Mode>("review")
  const [comment, setComment] = useState("")
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  const panel = useRef<HTMLElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)
  const queueCurrent = useRef<HTMLButtonElement>(null)
  const previous = useRef<Mode>("review")
  const [navigating, startNavigation] = useTransition()
  const title = navTitle(item, locale)
  const decision = data?.decisions.items[item.slug]
  const queue = items.filter(
    (entry) => data?.decisions.items[entry.slug]?.status !== "accepted",
  )
  const position = queue.indexOf(item)
  const visible = position >= 0 && Boolean(data || error)
  const busy = saving || loading || navigating
  const editing = mode === "revise" || mode === "delete"

  useEffect(() => {
    const controller = new AbortController()
    fetch(
      PREVIEW
        ? "/r-drafts/review.json"
        : `/review/api?slug=${encodeURIComponent(item.slug)}`,
      {
        signal: controller.signal,
        cache: "no-store",
      },
    )
      .then((response) => {
        if (!response.ok) throw new Error()
        return response.json()
      })
      .then((response: Data) => {
        if (controller.signal.aborted) return
        if (!PREVIEW) return setData(response)
        setData({
          decisions: previewDecisions(),
          results: {},
          manifests: response.manifests,
          builds: response.builds.filter(
            ({ name }) => name === item.slug || name === item.slug + "-css",
          ),
        })
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Не удалось загрузить данные")
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [item.slug, revision])

  function refresh() {
    setLoading(true)
    setError("")
    setRevision((value) => value + 1)
  }

  useEffect(() => {
    const node = panel.current
    if (!node || !visible) return
    const root = document.documentElement
    const update = () => {
      const rem = Number.parseFloat(getComputedStyle(root).fontSize)
      root.style.setProperty(
        "--review-panel-h",
        `${node.offsetHeight / rem}rem`,
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => {
      observer.disconnect()
      root.style.removeProperty("--review-panel-h")
    }
  }, [visible])

  useEffect(() => {
    if (mode === "revise") input.current?.focus()
    if (mode === "delete") cancel.current?.focus()
    if (mode === "queue") queueCurrent.current?.focus()
    if (mode === "review" && previous.current !== "review") {
      panel.current
        ?.querySelector<HTMLButtonElement>(`[data-mode="${previous.current}"]`)
        ?.focus()
    }
    previous.current = mode
  }, [mode, collapsed])

  const neighbor = (direction: number) =>
    queue[(position + direction + queue.length) % queue.length]
  function go(entry: Item) {
    startNavigation(() =>
      router.push(`${locale === "ru" ? "/ru" : ""}${entry.href}`),
    )
  }
  function changeMode(next: Mode) {
    if (busy) return
    if (next === "revise") setComment(decision?.comment || "")
    setError("")
    setMode(next)
  }

  async function save(status: Action) {
    if (!data || busy) return
    setSaving(true)
    setError("")
    try {
      const decisions = await saveDecision(
        item.slug,
        status,
        status === "revise"
          ? comment.trim()
          : status === "delete"
            ? decision?.comment || ""
            : "",
      )
      if (!panel.current) return
      const notice = {
        accepted: "Принято",
        revise: "На доработке",
        delete: "Помечено на удаление",
      }
      customToast.success(`${title} · ${notice[status]}`)
      setData({ ...data, decisions })
      setMode("review")
      // Recheck the returned decisions in case another tab reviewed a neighbor.
      for (let step = 1; step < queue.length; step++) {
        const next = neighbor(step)
        if (decisions.items[next.slug]?.status !== "accepted") {
          go(next)
          return
        }
      }
    } catch {
      setError("Не удалось сохранить решение. Повторите попытку.")
    } finally {
      setSaving(false)
    }
  }

  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (
      busy ||
      !data ||
      collapsed ||
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return
    const target = event.target
    const within =
      target instanceof HTMLElement && panel.current?.contains(target)
    if (
      !within &&
      target !== document.body &&
      target !== document.documentElement
    )
      return
    if (mode !== "review") {
      if (event.key === "Escape") {
        event.preventDefault()
        changeMode("review")
      }
      return
    }
    if (event.key === "1") void save("accepted")
    else if (event.key === "2") changeMode("revise")
    else if (event.key === "3") changeMode("delete")
    else if (
      queue.length > 1 &&
      (event.key === "ArrowRight" || event.key === "ArrowLeft")
    ) {
      go(neighbor(event.key === "ArrowRight" ? 1 : -1))
    } else return
    event.preventDefault()
  })
  useEffect(() => {
    if (!visible) return
    const handler = (event: KeyboardEvent) => onShortcut(event)
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [visible])

  if (!visible) return null
  const status =
    decision?.status === "revise"
      ? "На доработке"
      : decision?.status === "delete"
        ? "К удалению"
        : "Черновик"
  const arrow = (direction: number) => {
    const label = direction < 0 ? "Предыдущий черновик" : "Следующий черновик"
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={smallIcon}
        disabled={busy || editing || queue.length < 2}
        title={queue.length > 1 ? navTitle(neighbor(direction), locale) : label}
        aria-label={label}
        onClick={() => go(neighbor(direction))}
      >
        {direction < 0 ? <ChevronLeft /> : <ChevronRight />}
      </Button>
    )
  }
  return (
    <aside
      ref={panel}
      data-dev-only
      aria-label="Панель приёмки"
      aria-busy={busy}
      className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[100] max-h-[75dvh] max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl border bg-popover text-sm text-popover-foreground shadow-lg [overflow-wrap:anywhere] [&_button]:motion-reduce:transition-none"
    >
      {collapsed ? (
        <Button
          type="button"
          variant="ghost"
          className="h-11 max-w-full gap-2 px-4"
          aria-label="Развернуть панель приёмки"
          onClick={() => onCollapse(false)}
        >
          <span className="truncate">{title}</span>
          <span className="text-xs tabular-nums text-muted-foreground">
            {position + 1} / {queue.length}
          </span>
          <ChevronUp />
        </Button>
      ) : !data ? (
        <div className="grid gap-2 p-3">
          <p role="alert">{error}</p>
          <Button type="button" size="sm" onClick={refresh}>
            Повторить
          </Button>
        </div>
      ) : (
        <div className="@container w-[min(23.5rem,calc(100vw-1.75rem))] space-y-3 p-3">
          {PREVIEW && (
            <p className="text-xs text-muted-foreground">
              Решения действуют только в этой вкладке
            </p>
          )}
          <Collapsible key={mode}>
            <div className="flex items-center gap-1">
              <div className="min-w-0 flex-1 pl-0.5">
                <strong
                  className="block truncate text-base leading-tight"
                  title={title}
                >
                  {title}
                </strong>
                {mode === "review" ? (
                  <CollapsibleTrigger
                    title="Подробности проверки"
                    aria-label={`${status}. Подробности проверки`}
                    className="group flex min-h-6 max-w-full items-center gap-1 rounded-sm text-left text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <ReviewStatusDot status={decision?.status} />
                    {status}
                    <ChevronDown
                      aria-hidden
                      className="size-3 shrink-0 group-aria-expanded:rotate-180"
                    />
                  </CollapsibleTrigger>
                ) : (
                  <span className="flex min-h-6 items-center gap-1 text-xs text-muted-foreground">
                    <ReviewStatusDot status={decision?.status} />
                    {status}
                  </span>
                )}
              </div>
              <div className="flex items-center">
                {arrow(-1)}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="group gap-1 px-1 tabular-nums has-[>svg]:px-1"
                  title="Список черновиков"
                  disabled={busy || editing}
                  data-mode="queue"
                  aria-expanded={mode === "queue"}
                  aria-label={`Список черновиков, ${position + 1} из ${queue.length}`}
                  onClick={() =>
                    changeMode(mode === "queue" ? "review" : "queue")
                  }
                >
                  {position + 1}
                  <span className="text-muted-foreground">/</span>
                  {queue.length}
                  <ChevronDown
                    aria-hidden
                    className="size-3 text-muted-foreground group-aria-expanded:rotate-180"
                  />
                </Button>
                {arrow(1)}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={smallIcon}
                aria-label="Свернуть панель приёмки"
                title="Свернуть панель"
                disabled={saving}
                onClick={() => onCollapse(true)}
              >
                <Minus />
              </Button>
            </div>
            {mode === "review" && (
              <CollapsibleContent>
                <ReviewDetails
                  slug={item.slug}
                  data={data}
                  refreshing={loading}
                  refresh={refresh}
                />
              </CollapsibleContent>
            )}
          </Collapsible>
          {mode === "queue" ? (
            <nav
              aria-label="Черновики"
              className="grid max-h-[45dvh] gap-1 overflow-y-auto p-1"
            >
              {queue.map((entry, index) => (
                <Button
                  type="button"
                  key={entry.href}
                  ref={entry === item ? queueCurrent : undefined}
                  disabled={busy}
                  aria-current={entry === item ? "page" : undefined}
                  variant={entry === item ? "secondary" : "ghost"}
                  className="h-auto min-h-9 justify-start whitespace-normal text-left text-sm"
                  onClick={() =>
                    entry === item ? changeMode("review") : go(entry)
                  }
                >
                  <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    {navTitle(entry, locale)}
                  </span>
                  {entry === item ? (
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full bg-primary"
                    />
                  ) : (
                    <ReviewStatusDot
                      status={data.decisions.items[entry.slug]?.status}
                    />
                  )}
                </Button>
              ))}
            </nav>
          ) : mode === "revise" ? (
            <Form
              className="gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                void save("revise")
              }}
            >
              <Label htmlFor="review-comment" className="cursor-pointer">
                Что доработать?
              </Label>
              <Textarea
                id="review-comment"
                ref={input}
                value={comment}
                disabled={saving}
                onChange={(event) => setComment(event.target.value)}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
                rows={3}
                className="max-h-[30dvh] min-h-20 resize-y bg-background sm:text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving}
                  onClick={() => changeMode("review")}
                >
                  Отмена
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Сохраняем…" : "Сохранить"}
                </Button>
              </div>
            </Form>
          ) : mode === "delete" ? (
            <div className="space-y-3">
              <p>Пометить «{title}» на удаление? Файлы останутся на месте.</p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  ref={cancel}
                  variant="ghost"
                  disabled={saving}
                  onClick={() => changeMode("review")}
                >
                  Отмена
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={saving}
                  onClick={() => void save("delete")}
                >
                  {saving ? "Сохраняем…" : "Пометить"}
                </Button>
              </div>
            </div>
          ) : (
            <>
              {decision?.comment && (
                <p className="max-h-24 overflow-y-auto whitespace-pre-wrap border-l-2 pl-2 text-sm">
                  {decision.comment}
                </p>
              )}
              <div className="grid grid-cols-[1fr_1.16fr_auto] gap-2">
                <Button
                  type="button"
                  className={`${action} bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300`}
                  disabled={busy}
                  title="Принять черновик (1)"
                  aria-keyshortcuts="1"
                  onClick={() => void save("accepted")}
                >
                  <Check aria-hidden /> Принять{" "}
                  <Kbd aria-hidden className={keyHint}>
                    1
                  </Kbd>
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className={action}
                  disabled={busy}
                  title="Доработать (2)"
                  data-mode="revise"
                  aria-keyshortcuts="2"
                  onClick={() => changeMode("revise")}
                >
                  <Pencil aria-hidden /> Доработать{" "}
                  <Kbd aria-hidden className={keyHint}>
                    2
                  </Kbd>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Пометить на удаление"
                  title="Пометить на удаление (3)"
                  data-mode="delete"
                  aria-keyshortcuts="3"
                  disabled={busy}
                  className={`${action} min-w-10 text-destructive hover:bg-destructive/10 hover:text-destructive`}
                  onClick={() => changeMode("delete")}
                >
                  <Trash2 aria-hidden />
                  <Kbd aria-hidden className={keyHint}>
                    3
                  </Kbd>
                </Button>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
    </aside>
  )
}
