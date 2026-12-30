"use client"

import {
  ArrowLeft,
  Check,
  Eye,
  Monitor,
  PanelLeft,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Smartphone,
  Tablet,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import type { CoreChange } from "@/lib/builder/core"
import { type SiteDocument, siteThemes } from "@/lib/builder/document"
import { Button } from "@/registry/gooseui/ui/button"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"
import s from "./editor.module.css"
import { Inspector } from "./inspector"
import {
  core,
  type Snapshot,
  sectionName,
  snapshot,
  template,
  templateNames,
} from "./model"
import { Preview } from "./preview"
import { ProjectFiles, useLocalProject } from "./project-files"
import { SectionList } from "./section-list"
import { SiteTools } from "./site-tools"

const colors = [
  "Стандартная",
  "Лес",
  "Океан",
  "Вишня",
  "Графит",
  "Кобальт",
  "Апельсин",
]
const devices = [
  ["1280", Monitor, "Компьютер", "Desktop"],
  ["768", Tablet, "Планшет", "Tablet"],
  ["390", Smartphone, "Телефон", "Phone"],
] as const
const panes = [
  ["list", PanelLeft, "Секции", "Sections"],
  ["canvas", Monitor, "Страница", "Page"],
  ["fields", SlidersHorizontal, "Свойства", "Properties"],
] as const

export function Editor({ ru }: { ru: boolean }) {
  const [current, setCurrent] = useState(() =>
    snapshot(template(ru ? "coffee" : "local-business", ru)),
  )
  const { doc, id } = current
  const project = useLocalProject(ru, setCurrent)
  const [candidate, tryLayout] = useState<string>()
  const [interactive, setMode] = useState(false)
  const [device, setDevice] = useState("1280")
  const [panel, setPanel] = useState("canvas")
  const [notice, notify] = useState("")
  const [error, warn] = useState("")
  const past = useRef<Snapshot[]>([])
  const future = useRef<Snapshot[]>([])
  const group = useRef("")
  const suggestions = useMemo(
    () => core.recommend(doc, Number(device)),
    [doc, device],
  )
  const sections = doc.pages[0].sections
  const section = sections.find((s) => s.id === id)!
  useEffect(() => {
    const media = window.matchMedia("(max-width: 62rem)")
    if (media.matches) setDevice("390")
  }, [])
  function show(next: Snapshot) {
    if (next.doc !== doc) void project.save(next.doc)
    setCurrent(next)
    tryLayout(undefined)
    warn("")
    notify("")
  }
  function apply(next: Snapshot, key = "") {
    if (!key || group.current !== key) {
      past.current = [...past.current.slice(-49), current]
    }
    group.current = key
    future.current = []
    show(next)
  }
  function step(back: boolean) {
    const source = back ? past : future
    const dest = back ? future : past
    const next = source.current.pop()
    if (!next) return
    dest.current.push(current)
    group.current = ""
    show(next)
  }
  function select(id: string) {
    group.current = ""
    show(snapshot(doc, id))
    setPanel("fields")
  }
  function change(action: CoreChange, selection: string, field?: string) {
    const result = core.applyChange(doc, action)
    if (!result.ok) {
      if (!field)
        warn(
          result.issues[0].code === "missing_section"
            ? ru
              ? "Сначала измените ссылки на эту секцию."
              : "Update links to this section first."
            : ru
              ? "Проверьте данные секции. Изменение не применено."
              : "Check the section data. This change was not applied.",
        )
      return false
    }
    if (!result.changed) return true
    const next = snapshot(result.value, selection)
    apply(next, field ? id + "." + field : "")
    if (action.type === "move") {
      const index = next.doc.pages[0].sections.findIndex(
        (s) => s.id === selection,
      )
      notify(
        sectionName(next.doc.pages[0].sections[index], ru) +
          " · " +
          (index + 1) +
          " / " +
          sections.length,
      )
    }
    if (action.type === "duplicate" || action.type === "add") setPanel("fields")
    if (action.type === "remove") setPanel("list")
    return true
  }
  const test = candidate
    ? core.applyChange(doc, { type: "replace", id, variant: candidate })
    : null
  const preview = test?.ok ? test.value : doc
  const [previewKey, setPreviewKey] = useState(0)
  function replaceProject(next: SiteDocument) {
    if (JSON.stringify(doc) === JSON.stringify(next)) return
    apply(snapshot(next))
    setPreviewKey((k) => k + 1)
    setPanel("canvas")
    setMode(false)
  }
  function toggle() {
    setMode(!interactive)
    setPanel("canvas")
  }
  if (project.phase === "loading")
    return (
      <p className={s.loading} role="status">
        {ru ? "Открываем проект…" : "Opening project…"}
      </p>
    )
  return (
    <div
      className={s.editor}
      data-editor=""
      data-panel={panel}
      data-live={interactive}
      onBlurCapture={() => {
        group.current = ""
      }}
      onKeyDown={(e) => {
        if ((e.target as Element).closest("dialog")) return
        if (e.key === "Escape" && interactive) toggle()
        if (
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === "z" &&
          !(
            e.target instanceof HTMLInputElement ||
            e.target instanceof HTMLTextAreaElement
          )
        ) {
          e.preventDefault()
          step(!e.shiftKey)
        }
      }}
    >
      <header className={s.header}>
        <div className={s.brand}>
          {/* Use document navigation so unsaved changes trigger beforeunload. */}
          <a
            href={ru ? "/ru" : "/"}
            aria-label={ru ? "На главную GooseUI" : "GooseUI home"}
          >
            <img
              src="/favicon/favicon.svg"
              width="22"
              height="22"
              className="dark:invert"
              alt=""
            />
            <strong>GooseUI</strong>
          </a>
          <span>Builder</span>
        </div>
        <div className={s.tools}>
          <Button
            variant="ghost"
            size="icon"
            disabled={!past.current.length}
            aria-label={ru ? "Отменить" : "Undo"}
            onClick={() => step(true)}
          >
            <RotateCcw aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={!future.current.length}
            aria-label={ru ? "Повторить" : "Redo"}
            onClick={() => step(false)}
          >
            <RotateCw aria-hidden />
          </Button>
        </div>
        <ProjectFiles
          doc={doc}
          ru={ru}
          project={project}
          replace={replaceProject}
        />
        <div className={s.actions}>
          <Button
            variant={interactive ? "default" : "outline"}
            size="sm"
            onClick={toggle}
          >
            {interactive ? <ArrowLeft aria-hidden /> : <Eye aria-hidden />}
            {interactive
              ? ru
                ? "Редактировать"
                : "Edit"
              : ru
                ? "Просмотр"
                : "Preview"}
          </Button>
        </div>
      </header>
      <div className={s.main}>
        <aside className={s.left}>
          <div className={s.project}>
            <Field>
              <FieldLabel htmlFor="preset">
                {ru ? "Шаблон сайта" : "Site template"}
              </FieldLabel>
              <Select
                id="preset"
                value=""
                onValueChange={(v) => {
                  if (v) replaceProject(template(v, ru))
                }}
              >
                <SelectOption value="" disabled>
                  {doc.pages[0].title ?? "GooseUI"}
                </SelectOption>
                <SelectOption value="local-business">
                  {ru ? "Демо-клиника" : "Demo clinic"}
                </SelectOption>
                {Object.entries(templateNames).map(([key, label]) => (
                  <SelectOption key={key} value={key}>
                    {label}
                    {!ru && " (RU)"}
                  </SelectOption>
                ))}
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="color">
                {ru ? "Тема сайта" : "Site theme"}
              </FieldLabel>
              <Select
                id="color"
                value={doc.theme}
                onValueChange={(v) =>
                  change(
                    { type: "settings", theme: v as SiteDocument["theme"] },
                    id,
                  )
                }
              >
                {siteThemes.map((theme, i) => (
                  <SelectOption key={theme} value={theme}>
                    {ru ? colors[i] : theme}
                  </SelectOption>
                ))}
              </Select>
            </Field>
            <SiteTools
              doc={doc}
              ru={ru}
              width={Number(device)}
              suggestions={suggestions}
              select={select}
              commit={(action) => change(action, id)}
            />
          </div>
          <SectionList
            doc={doc}
            ru={ru}
            selected={id}
            select={select}
            change={change}
          />
        </aside>
        <section className={s.center}>
          <div className={s.toolbar}>
            <Tabs value={device} onValueChange={setDevice} data-devices="">
              <TabsList aria-label={ru ? "Ширина страницы" : "Page width"}>
                {devices.map(([width, Icon, rus, eng]) => (
                  <TabsTrigger
                    key={width}
                    value={width}
                    aria-label={ru ? rus : eng}
                  >
                    <Icon aria-hidden />
                    <span>{width}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            {candidate && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  change({ type: "replace", id, variant: candidate }, id)
                }
              >
                <Check aria-hidden />
                {ru ? "Применить" : "Apply"}
              </Button>
            )}
          </div>
          <Preview
            key={previewKey}
            ru={ru}
            device={device}
            state={{ doc: preview, selected: id, interactive }}
            onSelect={select}
          />
          <div className={s.caption}>
            {interactive
              ? ru
                ? "Проверка сайта · отправка форм и внешние переходы отключены"
                : "Preview · form delivery and external links are disabled"
              : candidate
                ? ru
                  ? "Пробный макет"
                  : "Layout preview"
                : ru
                  ? "Нажмите на секцию, чтобы изменить её"
                  : "Select a section to edit it"}
          </div>
        </section>
        <aside className={s.right}>
          <Inspector
            key={id}
            doc={doc}
            section={section}
            ru={ru}
            change={change}
            suggestion={suggestions.find((s) => s.id === id)!}
            candidate={candidate}
            tryLayout={tryLayout}
          />
        </aside>
      </div>
      {!interactive && (
        <Tabs className={s.mobile} value={panel} onValueChange={setPanel}>
          <TabsList aria-label={ru ? "Область редактора" : "Editing area"}>
            {panes.map(([value, Icon, rus, eng]) => (
              <TabsTrigger value={value} key={value}>
                <Icon aria-hidden />
                {ru ? rus : eng}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      )}
      <span className="sr-only" role="status">
        {notice}
      </span>
      {error && (
        <div role="alert" className={s.error}>
          {error}
          <Button size="sm" variant="outline" onClick={() => warn("")}>
            {ru ? "Закрыть" : "Close"}
          </Button>
        </div>
      )}
    </div>
  )
}
