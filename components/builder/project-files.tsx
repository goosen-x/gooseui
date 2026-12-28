"use client"

import { Download, FolderOpen } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { type SiteDocument, serializeProject } from "@/lib/builder/document"
import { readDocument } from "@/lib/builder/migrations"
import { Conflict, loadProject, saveProject } from "@/lib/builder/storage"
import { Button } from "@/registry/gooseui/ui/button"
import { Input } from "@/registry/gooseui/ui/input"
import s from "./editor.module.css"
import { type Snapshot, snapshot } from "./model"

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
      slot.copy = crypto.randomUUID()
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
          variant="default"
          size="sm"
          title={exportLabel}
          aria-label={exportLabel}
          onClick={() =>
            download(json(serializeProject(doc)), "gooseui.project.json")
          }
        >
          <Download aria-hidden />
          <span>{ru ? "Скачать" : "Download"}</span>
        </Button>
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
