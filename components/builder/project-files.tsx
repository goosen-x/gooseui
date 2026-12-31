"use client"

import {
  Download,
  FileArchive,
  FileJson,
  FolderOpen,
  LoaderCircle,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { type SiteDocument, serializeProject } from "@/lib/builder/document"
import { exportNotes, exportWarnings } from "@/lib/builder/export/manifest"
import { readDocument } from "@/lib/builder/migrations"
import { Conflict, loadProject, saveProject } from "@/lib/builder/storage"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/gooseui/ui/dialog"
import { Input } from "@/registry/gooseui/ui/input"
import s from "./editor.module.css"
import { core, localId, type Snapshot, snapshot } from "./model"

const messages = {
  loading: ["Открываем проект…", "Opening project…"],
  initial: ["Автосохранение в браузере", "Autosave in this browser"],
  saving: ["Сохраняем…", "Saving…"],
  saved: ["Сохранено в браузере", "Saved in this browser"],
  conflict: ["Другая вкладка изменила проект", "Changed in another tab"],
  recovered: ["Открыта резервная версия", "Opened the last good version"],
  invalid: [
    "Проект не читается. Открыт пример",
    "Unreadable project. Showing an example",
  ],
  error: ["Не сохранено. Скачайте проект", "Not saved. Download your project"],
} as const
type Phase = keyof typeof messages
type Writer = {
  key: string
  revision: number
  busy?: boolean
  blocked?: boolean
  pending?: SiteDocument
  copy?: string
}
function json(value: string) {
  return new Blob([value], { type: "application/json" })
}
function download(blob: Blob, name: string) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function useLocalProject(ru: boolean, init: (data: Snapshot) => void) {
  const [phase, status] = useState<Phase>("loading")
  const writer = useRef<Writer>({ key: "", revision: 0 })
  const [original, keep] = useState<Blob>()
  useEffect(() => {
    let current = true
    const copy = new URL(location.href).searchParams.get("copy")
    const key =
      (ru ? "ru" : "en") +
      (copy && /^[a-f0-9-]{36}$/.test(copy) ? "/" + copy : "")
    status("loading")
    keep(undefined)
    writer.current = { key, revision: 0 }
    loadProject(key)
      .then((record) => {
        if (!current) return
        writer.current.revision = record.revision
        if (record.doc) init(snapshot(record.doc))
        if ("original" in record) {
          writer.current.blocked = true
          keep(json(JSON.stringify(record.original, null, 2)))
          status(record.doc ? "recovered" : "invalid")
        } else status(record.doc ? "saved" : "initial")
      })
      .catch(() => {
        if (current) status("error")
      })
    return () => {
      current = false
    }
  }, [ru, init])

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      const { busy, pending } = writer.current
      if (busy || pending) {
        event.preventDefault()
        event.returnValue = true
      }
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [])

  // One transaction at a time. While it runs only the latest snapshot matters,
  // including an undo to the document that was on disk when the write started.
  async function save(doc: SiteDocument, asCopy = false) {
    const slot = writer.current
    if (asCopy) {
      if (slot.busy) return
      slot.copy = localId()
      slot.key = (ru ? "ru/" : "en/") + slot.copy
      slot.revision = 0
      slot.blocked = false
    }
    slot.pending = doc
    if (slot.busy || slot.blocked) return
    slot.busy = true
    status("saving")
    try {
      while (slot.pending) {
        const next = slot.pending
        slot.pending = undefined
        try {
          slot.revision = await saveProject(slot.key, slot.revision, next)
        } catch (error) {
          slot.pending ??= next
          throw error
        }
        if (slot !== writer.current) return
        if (slot.copy) {
          const address = new URL(location.href)
          address.searchParams.set("copy", slot.copy)
          window.history.replaceState(null, "", address)
          slot.copy = undefined
          keep(undefined)
        }
      }
      status("saved")
    } catch (error) {
      if (slot !== writer.current) return
      slot.blocked = error instanceof Conflict
      status(slot.blocked ? "conflict" : "error")
    } finally {
      slot.busy = false
    }
  }
  return { phase, save, original }
}

export function ProjectFiles({
  doc,
  ru,
  project,
  replace,
}: {
  doc: SiteDocument
  ru: boolean
  project: ReturnType<typeof useLocalProject>
  replace: (next: SiteDocument) => void
}) {
  const { phase, save, original } = project
  const input = useRef<HTMLInputElement>(null)
  const [failure, report] = useState<File>()
  const [reading, read] = useState(false)
  const copy =
    phase === "conflict" || phase === "recovered" || phase === "invalid"
  const open = ru ? "Открыть проект" : "Open project"
  const exportLabel = ru ? "Скачать проект" : "Download project"
  const source = ru ? "Скачать оригинал" : "Download original"
  return (
    <>
      <div className={s.save} role="status" data-save={phase}>
        <span>{messages[phase][ru ? 0 : 1]}</span>
        {copy && (
          <Button variant="outline" size="sm" onClick={() => save(doc, true)}>
            {ru ? "Сохранить копию" : "Save a copy"}
          </Button>
        )}
        {phase === "error" && (
          <Button variant="outline" size="sm" onClick={() => save(doc)}>
            {ru ? "Повторить запись" : "Retry save"}
          </Button>
        )}
        {original && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => download(original, "gooseui.original.json")}
          >
            {source}
          </Button>
        )}
      </div>
      <div className={s.files}>
        <Input
          ref={input}
          type="file"
          className="hidden"
          aria-label={open}
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (!file) return
            read(true)
            try {
              const text = new TextDecoder("utf-8", { fatal: true }).decode(
                await file.arrayBuffer(),
              )
              const next = readDocument(JSON.parse(text))
              report(undefined)
              replace(next)
            } catch {
              report(file)
            } finally {
              read(false)
            }
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          title={open}
          aria-label={open}
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          <FolderOpen aria-hidden />
          <span>{ru ? "Открыть" : "Open"}</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          title={exportLabel}
          aria-label={exportLabel}
          onClick={() =>
            download(json(serializeProject(doc)), "gooseui.project.json")
          }
        >
          <FileJson aria-hidden />
          <span>JSON</span>
        </Button>
        <NextExport doc={doc} ru={ru} />
      </div>
      {failure && (
        <div role="alert" className={s.error}>
          {ru
            ? "Не удалось открыть проект. Проверьте версию, данные и ссылки."
            : "Could not open the project. Check its version, content and links."}
          <Button
            variant="outline"
            size="sm"
            onClick={() => download(failure, "gooseui.original.json")}
          >
            {source}
          </Button>
          <Button variant="outline" size="sm" onClick={() => report(undefined)}>
            {ru ? "Закрыть" : "Close"}
          </Button>
        </div>
      )}
    </>
  )
}

function NextExport({ doc, ru }: { doc: SiteDocument; ru: boolean }) {
  const [open, setOpen] = useState(false)
  const [pending, busy] = useState(false)
  const [error, report] = useState("")
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])
  const label = ru ? "Экспорт в Next.js" : "Export to Next.js"
  const warnings = open ? exportWarnings(exportNotes(doc), ru) : []
  if (open && core.audit(doc).length)
    warnings.unshift(
      ru
        ? "Перед публикацией откройте «Проверку сайта» в панели секций. Исходники можно скачать сейчас."
        : "Review Check site in the Sections panel before publishing. You can download the source now.",
    )
  function toggle(next: boolean) {
    if (!next) {
      request.current?.abort()
      request.current = null
      busy(false)
    }
    report("")
    setOpen(next)
  }
  async function run() {
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    busy(true)
    report("")
    try {
      const response = await fetch("/api/builder/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(doc),
        signal: controller.signal,
      })
      if (
        !response.ok ||
        response.headers.get("content-type") !== "application/zip"
      ) {
        const reason = await response.json().catch(() => null)
        if (controller.signal.aborted) return
        const messages: Record<string, [string, string]> = {
          too_large: [
            "Проект слишком большой. Уменьшите размер файла или число секций.",
            "The project is too large. Reduce file size or the number of sections.",
          ],
          unsafe_path: [
            "Проверьте пути к изображениям в проекте.",
            "Check image paths in your project.",
          ],
          unsupported_path: [
            "Для страницы нужен локальный путь, например / или /clinic.",
            "Use a local page path such as / or /clinic.",
          ],
          unused_content: [
            "Удалите из JSON данные, которые не привязаны к секциям.",
            "Remove unreferenced content from the project JSON.",
          ],
          unavailable_variant: [
            "В проекте есть недоступный макет.",
            "The project uses an unavailable layout.",
          ],
        }
        const detail = messages[reason?.code]?.[ru ? 0 : 1]
        if (detail) {
          report(detail)
          return
        }
        throw new Error("export_failed")
      }
      const blob = await response.blob()
      if (controller.signal.aborted) return
      download(blob, "gooseui-next.zip")
      toggle(false)
    } catch {
      if (!controller.signal.aborted)
        report(
          ru
            ? "Не удалось подготовить ZIP. Повторите попытку или скачайте проект в JSON."
            : "Could not prepare the ZIP. Try again or download the JSON project.",
        )
    } finally {
      if (request.current === controller) {
        request.current = null
        busy(false)
      }
    }
  }
  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild>
        <Button size="sm" title={label} aria-label={label}>
          <FileArchive aria-hidden />
          <span>{ru ? "Экспорт" : "Export"}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="text-left">
          <DialogTitle className="pe-8">{label}</DialogTitle>
          <DialogDescription>
            {ru
              ? "ZIP с исходниками страницы, компонентами React, стилями Tailwind, локальными ресурсами и файлом проекта."
              : "A ZIP with page source, React components, Tailwind styles, local assets and the project file."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 border-y py-4 text-sm">
          <p className="font-medium break-words">
            {doc.pages[0].title ?? doc.pages[0].path}
          </p>
          <p className="text-muted-foreground">
            {ru ? "После распаковки выполните" : "After extracting, run"}{" "}
            <code className="text-foreground">pnpm install</code>{" "}
            {ru ? "и" : "and"} <code className="text-foreground">pnpm dev</code>
            .
          </p>
          {warnings.length > 0 && (
            <ul className="grid list-disc gap-1 ps-4 text-muted-foreground [overflow-wrap:anywhere]">
              {warnings.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-muted-foreground text-sm">
          {ru
            ? "Для сборки архива редактор отправит текущий проект на сервер GooseUI. Сервер не сохраняет проект."
            : "The editor sends this project to the GooseUI server to build the ZIP. The server does not store it."}
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{ru ? "Отмена" : "Cancel"}</Button>
          </DialogClose>
          <Button disabled={pending} aria-busy={pending} onClick={run}>
            {pending ? (
              <LoaderCircle className="motion-safe:animate-spin" aria-hidden />
            ) : (
              <Download aria-hidden />
            )}
            {pending
              ? ru
                ? "Готовим ZIP…"
                : "Preparing ZIP…"
              : ru
                ? "Скачать ZIP"
                : "Download ZIP"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
