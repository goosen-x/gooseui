"use client"
import { ArrowUpRight, Code2, Eye, Pause, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { ComponentTask } from "@/components/docs/ai-task"
import { CssIcon, HtmlIcon, TailwindIcon } from "@/components/format-icons"
import { Link } from "@/i18n/navigation"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Carousel,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/gooseui/ui/carousel"
import { CodeBlock, CodeBlockContent } from "@/registry/gooseui/ui/code-block"
import { CopyButton } from "@/registry/gooseui/ui/copy-button"
import { Tabs, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"
import s from "./home.module.css"
import type { studioSlides } from "./studio-slides"

export function Studio({
  ru,
  slides,
}: {
  ru: boolean
  slides: ReturnType<typeof studioSlides>
}) {
  const [format, setFormat] = useState<"tailwind" | "modules" | "html">(
    "tailwind",
  )
  const [mode, setMode] = useState("preview")
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const studio = useRef<HTMLElement>(null)
  const current = slides[index]
  const source = current.samples[format]
  const preview = mode === "preview"
  const title = ru ? "Примеры компонентов" : "Component examples"
  const playback = paused
    ? ru
      ? "Включить автолистание"
      : "Start autoplay"
    : ru
      ? "Остановить автолистание"
      : "Pause autoplay"

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    if (studio.current) observer.observe(studio.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={studio}
      className={s.studio}
      id="formats"
      aria-label={title}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) =>
        setFocused(event.target.matches(":focus-visible"))
      }
      onBlurCapture={() => setFocused(false)}
    >
      <div className={s.bar}>
        <Link href={`/docs/components/${current.slug}`} className={s.link}>
          {current.name} <ArrowUpRight aria-hidden />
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
      <Carousel
        loop
        aria-label={title}
        autoPlay={
          visible && preview && !paused && !hovered && !focused ? 6500 : 0
        }
        onScrollCapture={(event) => {
          const view = event.target
          if (
            !(view instanceof HTMLElement) ||
            view.dataset.slot !== "carousel-viewport"
          )
            return
          const distance = view.scrollWidth - view.clientWidth
          if (!distance) return
          const progress = view.scrollLeft / distance
          setIndex(
            Math.round(
              Math.min(1, Math.max(0, progress)) * (slides.length - 1),
            ),
          )
        }}
      >
        {slides.map((slide, i) => (
          <CarouselItem
            key={slide.slug}
            className={s.stage}
            aria-label={slide.name}
            inert={i !== index}
          >
            <div className={s.preview} hidden={!preview}>
              {slide.preview}
            </div>
            {!preview && i === index && (
              <CodeBlock
                key={format}
                className={s.source}
                code={source}
                language={format === "html" ? "html" : "tsx"}
                wrap
              >
                <div className="border-b px-3 py-2">
                  <ComponentTask
                    slug={slide.slug}
                    format={format}
                    docs={`/docs/components/${slide.slug}`}
                    source={source}
                  />
                </div>
                <CodeBlockContent
                  aria-label={ru ? "Исходный код" : "Source code"}
                  className="h-full max-h-none"
                />
              </CodeBlock>
            )}
          </CarouselItem>
        ))}
        <div className={s.bar}>
          <Tabs
            value={format}
            onValueChange={(v) => {
              setFormat(v as typeof format)
              setMode("code")
            }}
          >
            <TabsList
              className={s.formats}
              aria-label={ru ? "Формат кода" : "Code format"}
            >
              <TabsTrigger value="tailwind">
                <TailwindIcon />
                Tailwind
              </TabsTrigger>
              <TabsTrigger value="modules">
                <CssIcon />
                CSS Modules
              </TabsTrigger>
              <TabsTrigger value="html">
                <HtmlIcon />
                HTML + CSS
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className={s.navigation}>
            <CarouselPrevious
              aria-label={ru ? "Предыдущий компонент" : "Previous component"}
              className={s.arrow}
            />
            <CarouselDots
              className={s.pagination}
              aria-label={ru ? "Выбрать компонент" : "Choose component"}
              slideLabel={(page) =>
                `${ru ? "Показать" : "Show"} ${slides[page - 1].name}`
              }
            />
            <CarouselNext
              aria-label={ru ? "Следующий компонент" : "Next component"}
              className={s.arrow}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={s.playback}
              aria-label={playback}
              title={playback}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
            </Button>
          </div>
          <CopyButton
            key={current.slug + format}
            value={source}
            labels={{
              copy: ru ? "Скопировать код" : "Copy code",
              copied: ru ? "Скопировано" : "Copied",
            }}
          />
        </div>
      </Carousel>
    </section>
  )
}
