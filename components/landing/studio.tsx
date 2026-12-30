"use client"
import { ArrowUpRight, Code2, Eye } from "lucide-react"
import { useState } from "react"
import { Link } from "@/i18n/navigation"
import { CompareSlider } from "@/registry/gooseui/ui/compare-slider"
import { CopyButton } from "@/registry/gooseui/ui/copy-button"
import { Tabs, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"
import s from "./home.module.css"

export function Studio({
  ru,
  photo,
  samples,
}: {
  ru: boolean
  photo: string
  samples: Record<string, string>
}) {
  const [format, setFormat] = useState("tailwind")
  const [mode, setMode] = useState("preview")
  const source = samples[format]
  return (
    <section
      className={s.studio}
      id="formats"
      aria-label={
        ru ? "Один компонент, три формата" : "One component, three formats"
      }
    >
      <div className={s.bar}>
        <Link href="/docs/components/compare-slider" className={s.link}>
          Compare Slider <ArrowUpRight aria-hidden />
        </Link>
        <Tabs value={mode} onValueChange={setMode}>
          <TabsList aria-label={ru ? "Режим" : "View"}>
            <TabsTrigger value="preview">
              <Eye aria-hidden />
              {ru ? "Пример" : "Preview"}
            </TabsTrigger>
            <TabsTrigger value="code">
              <Code2 aria-hidden />
              {ru ? "Код" : "Code"}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className={s.stage}>
        <div hidden={mode !== "preview"}>
          <CompareSlider
            className={s.slider}
            sliderLabel={ru ? "Сравнить фотографии" : "Compare photos"}
            before={<img src={photo} alt="" className="grayscale" />}
            after={
              <img
                src={photo}
                alt={ru ? "Лодка на горном озере" : "Boat on a mountain lake"}
                fetchPriority="high"
              />
            }
          />
        </div>
        {mode === "code" && (
          <pre key={format} className={s.source}>
            <code>{source}</code>
          </pre>
        )}
      </div>
      <div className={s.bar}>
        <Tabs
          value={format}
          onValueChange={(v) => {
            setFormat(v)
            setMode("code")
          }}
        >
          <TabsList aria-label={ru ? "Формат кода" : "Code format"}>
            <TabsTrigger value="tailwind">Tailwind</TabsTrigger>
            <TabsTrigger value="modules">CSS Modules</TabsTrigger>
            <TabsTrigger value="html">HTML + CSS</TabsTrigger>
          </TabsList>
        </Tabs>
        <CopyButton
          key={format}
          value={source}
          labels={{
            copy: ru ? "Скопировать код" : "Copy code",
            copied: ru ? "Скопировано" : "Copied",
          }}
        />
      </div>
    </section>
  )
}
