import {
  ArrowDown,
  ArrowUpRight,
  RotateCcw,
  RotateCw,
  Sparkles,
} from "lucide-react"
import type { ReactNode } from "react"
import type { Locale } from "@/i18n/routing"
import { CircularText } from "@/registry/gooseui/effects/circular-text"
import { Button } from "@/registry/gooseui/ui/button"

// Server demos: no state, the links are plain anchors and the rotation is CSS.

const texts = {
  en: {
    heroText: "Discover your dream property ✨",
    heroLabel: "Discover your dream property",
    cueText: "Scroll to explore the library",
    cueLabel: "Scroll to the installation section",
    clockwise: "Clockwise, 10 s",
    counterclockwise: "Counterclockwise, 6 s",
    pauseOnHover: "Pauses on hover, 20 s",
    graphemeText: "Family 👨‍👩‍👧‍👦 flag 🇯🇵 thumbs 👍🏽 sparks ✨ ",
  },
  ru: {
    heroText: "Откройте для себя дом мечты ✨",
    heroLabel: "Откройте для себя дом мечты",
    cueText: "Листайте, чтобы изучить библиотеку",
    cueLabel: "Перейти к разделу установки",
    clockwise: "По часовой, 10 с",
    counterclockwise: "Против часовой, 6 с",
    pauseOnHover: "Пауза при наведении, 20 с",
    graphemeText: "Семья 👨‍👩‍👧‍👦 флаг 🇯🇵 палец 👍🏽 искры ✨ ",
  },
}

type DemoProps = { locale: Locale }

/** Round link with a spring scale; the arrow swap is driven by group-hover. */
export function CircularTextHeroDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <a
      href="#installation"
      aria-label={t.heroLabel}
      className="group cursor-pointer rounded-full outline-none transition-[scale] duration-300 ease-[cubic-bezier(0.408,1.882,0.639,0.999)] hover:scale-110 active:scale-[0.98] focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
    >
      <CircularText text={t.heroText} size={170}>
        {/* Button styles on a span: a button inside a link would be invalid */}
        <Button asChild size="icon" className="size-20 rounded-full">
          <span aria-hidden="true" className="relative overflow-hidden">
            <ArrowUpRight className="size-6 transition-transform duration-300 group-hover:translate-x-[150%] group-hover:-translate-y-[150%]" />
            <ArrowUpRight className="absolute size-6 -translate-x-[150%] translate-y-[150%] transition-transform duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:delay-100" />
          </span>
        </Button>
      </CircularText>
    </a>
  )
}

export function CircularTextCueDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <CircularText
      text={t.cueText}
      separator=" • "
      size={180}
      duration={16}
      textClassName="text-[11px] font-medium uppercase tracking-[0.15em]"
    >
      <Button asChild size="icon" className="size-14 rounded-full">
        <a href="#installation" aria-label={t.cueLabel}>
          <ArrowDown className="size-5" />
        </a>
      </Button>
    </CircularText>
  )
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <figcaption className="text-sm text-muted-foreground">
      {children}
    </figcaption>
  )
}

export function CircularTextMotionDemo({ locale }: DemoProps) {
  const t = texts[locale]
  const text = "Round and round "
  const ruText = "Круг за кругом "
  const ring = locale === "ru" ? ruText : text
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <figure className="flex flex-col items-center gap-3">
        <CircularText text={ring} size={130} duration={10}>
          <RotateCw
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </CircularText>
        <Caption>{t.clockwise}</Caption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <CircularText
          text={ring}
          size={130}
          duration={6}
          direction="counterclockwise"
        >
          <RotateCcw
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </CircularText>
        <Caption>{t.counterclockwise}</Caption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <CircularText text={ring} size={130} duration={20} pauseOnHover>
          <Sparkles
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </CircularText>
        <Caption>{t.pauseOnHover}</Caption>
      </figure>
    </div>
  )
}

export function CircularTextGraphemeDemo({ locale }: DemoProps) {
  const t = texts[locale]
  return (
    <CircularText text={t.graphemeText} size={200} duration={24}>
      <Sparkles className="size-8 text-primary" aria-hidden="true" />
    </CircularText>
  )
}
