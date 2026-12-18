"use client"

import { useLocale } from "next-intl"
import { useState } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import {
  SlideToConfirm,
  type SlideToConfirmGesture,
  type SlideToConfirmPoint,
} from "@/registry/gooseui/ui/slide-to-confirm"

// ---------------------------------------------------------------------------
// Texts
// ---------------------------------------------------------------------------

const en = {
  slide: "Slide to sign up",
  done: "Signed up",
  compare: "Or send a bot:",
  bots: {
    puppeteer: "Puppeteer",
    ease: "Smooth curve",
    noisy: "Fake hand",
    keyScript: "Script: Enter",
  },
  you: "You",
  pointer: "Drag",
  keyboard: "Keyboard",
  waiting: "Slide the handle, press Enter on it, or send a bot",
  points: "points",
  ms: "ms",
  rDuration: "Lasts 200 ms or more",
  rPoints: "8 points or more",
  rSpread: "Uneven speed, spread 0.15+",
  rWobble: "Moves a little on Y",
  rTrusted: "Real key event (isTrusted)",
  rHold: "Key held 30 ms or more",
  rFocus: "Focus came by Tab or click",
  human: "Looks human",
  bot: "Looks like a bot",
  mark: "Flagged",
  humanNote: "The form goes through as usual.",
  botNote: "The server can drop the request or flag it.",
  markNote:
    "Screen reader users confirm with keys too, so a weak key signal flags the request instead of rejecting it. Other signals decide.",
  noisyNote:
    "This bot passes: it fakes timing, speed and jitter. Shape rules stop simple scripts, not careful ones.",
  serverNote:
    "The rules run here for the demo. In production the form sends the record and the server applies them.",
  passed: "rules passed",
  checking: "Checking",
  checkingNote: "The server is checking the record…",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    slide: "Сдвиньте, чтобы записаться",
    done: "Вы записаны",
    compare: "Или отправьте бота:",
    bots: {
      puppeteer: "Puppeteer",
      ease: "Плавная кривая",
      noisy: "Имитация руки",
      keyScript: "Скрипт: Enter",
    },
    you: "Вы",
    pointer: "Свайп",
    keyboard: "Клавиатура",
    waiting: "Сдвиньте ползунок, нажмите на нём Enter или отправьте бота",
    points: "точек",
    ms: "мс",
    rDuration: "Длится от 200 мс",
    rPoints: "От 8 точек",
    rSpread: "Неровная скорость, разброс от 0.15",
    rWobble: "Есть дрожание по Y",
    rTrusted: "Настоящее событие (isTrusted)",
    rHold: "Клавишу держали от 30 мс",
    rFocus: "Фокус пришёл через Tab или клик",
    human: "Похоже на человека",
    bot: "Похоже на бота",
    mark: "Пометка",
    humanNote: "Форма уходит как обычно.",
    botNote: "Сервер может отбросить заявку или пометить её.",
    markNote:
      "С клавиатуры подтверждают и люди со скринридером, поэтому слабый сигнал нажатия ставит пометку, а не отклоняет заявку. Решают другие сигналы.",
    noisyNote:
      "Этот бот проходит: он подделывает время, скорость и дрожание. Правила по форме жеста ловят простые скрипты, но не аккуратных ботов.",
    serverNote:
      "В демо правила считаются здесь. На сайте форма отправляет запись, а правила применяет сервер.",
    passed: "правил пройдено",
    checking: "Проверяем",
    checkingNote: "Сервер проверяет запись…",
  },
}

type T = typeof en

// ---------------------------------------------------------------------------
// Logic
// ---------------------------------------------------------------------------

type Bot = keyof T["bots"]
type Verdict = "human" | "bot" | "mark"
type Rule = {
  label: string
  value: string
  ok: boolean
}
type Run = { gesture: SlideToConfirmGesture; source: string; bot?: Bot }
type Result = { rules: Rule[]; verdict: Verdict; passed: number }

const DIST = 230
const smooth = (k: number) => k * k * (3 - 2 * k)
const noise = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
const BOTS: Record<Bot, () => SlideToConfirmGesture> = {
  // page.mouse.move(x, y, { steps: 20 }): equal steps, back to back
  puppeteer: () => ({
    type: "pointer",
    trail: Array.from(
      { length: 21 },
      (_, i): SlideToConfirmPoint => [i * 4, Math.round((DIST * i) / 20), 0],
    ),
  }),
  // Ease in and out, every frame exactly 16 ms, no jitter
  ease: () => ({
    type: "pointer",
    trail: Array.from(
      { length: 31 },
      (_, i): SlideToConfirmPoint => [
        i * 16,
        Math.round(DIST * smooth(i / 30)),
        0,
      ],
    ),
  }),
  // Noise in timing, speed and Y, like ghost-cursor
  noisy: () => {
    const n = 26 + Math.floor(Math.random() * 10)
    let t = 0
    return {
      type: "pointer",
      trail: Array.from({ length: n }, (_, i): SlideToConfirmPoint => {
        if (i) t += Math.round(16 + noise() * 5)
        const x = DIST * smooth(Math.min(1, i / (n - 1) + noise() * 0.02))
        return [t, i ? Math.round(x) : 0, i ? Math.round(noise() * 2.5) : 0]
      }),
    }
  },
  // el.focus() and dispatchEvent(new KeyboardEvent("keydown", ...))
  keyScript: () => ({
    type: "keyboard",
    hold: 0,
    focus: "script",
    focusToKey: 0,
    trusted: false,
  }),
}

const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1)

const analyze = (g: SlideToConfirmGesture, t: T): Result => {
  let rules: Rule[]
  if (g.type === "keyboard") {
    rules = [
      { label: t.rTrusted, value: String(g.trusted), ok: g.trusted },
      {
        label: t.rHold,
        value: `${g.hold} ${t.ms}`,
        ok: g.hold >= 30,
      },
      { label: t.rFocus, value: g.focus, ok: g.focus !== "script" },
    ]
  } else {
    const trail = g.trail
    const duration = trail.at(-1)?.[0] ?? 0
    const speeds: number[] = []
    for (let i = 1; i < trail.length; i++) {
      const dt = trail[i][0] - trail[i - 1][0]
      if (dt > 0) speeds.push((trail[i][1] - trail[i - 1][1]) / dt)
    }
    const m = mean(speeds)
    const sd = Math.sqrt(mean(speeds.map((v) => (v - m) ** 2)))
    const spread = Math.abs(m) > 0 ? sd / Math.abs(m) : 0
    const ys = trail.map((p) => p[2])
    const wobble = Math.max(...ys) - Math.min(...ys)
    rules = [
      {
        label: t.rDuration,
        value: `${duration} ${t.ms}`,
        ok: duration >= 200,
      },
      {
        label: t.rPoints,
        value: String(trail.length),
        ok: trail.length >= 8,
      },
      {
        label: t.rSpread,
        value: spread.toFixed(2),
        ok: spread >= 0.15,
      },
      {
        label: t.rWobble,
        value: `${wobble} px`,
        ok: wobble > 0,
      },
    ]
  }
  const passed = rules.filter((r) => r.ok).length
  const allOk = passed === rules.length
  return {
    rules,
    passed,
    verdict: allOk ? "human" : g.type === "keyboard" ? "mark" : "bot",
  }
}

const VERDICT_TEXT: Record<Verdict, string> = {
  human: "text-success",
  bot: "text-destructive",
  mark: "text-warning",
}

const note = (run: Run, result: Result, t: T) =>
  run.bot === "noisy"
    ? t.noisyNote
    : result.verdict === "human"
      ? t.humanNote
      : result.verdict === "bot"
        ? t.botNote
        : t.markNote

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

function Sparkline({
  trail,
  className,
}: {
  trail: SlideToConfirmPoint[]
  className?: string
}) {
  const tMax = Math.max(1, trail.at(-1)?.[0] ?? 1)
  const xMax = Math.max(1, ...trail.map((p) => Math.abs(p[1])))
  const line = trail
    .map((p) => `${(p[0] / tMax) * 100},${38 - (Math.abs(p[1]) / xMax) * 36}`)
    .join(" ")
  return (
    <svg
      viewBox="0 0 100 40"
      preserveAspectRatio="none"
      className={cn("h-10 w-full text-primary", className)}
      aria-hidden="true"
    >
      <polygon points={`0,40 ${line} 100,40`} className="fill-primary/10" />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

function KindPill({ g, t }: { g?: SlideToConfirmGesture; t: T }) {
  return (
    <div className="inline-flex rounded-full bg-muted p-0.5 text-xs">
      {(["pointer", "keyboard"] as const).map((type) => (
        <span
          key={type}
          className={cn(
            "rounded-full px-2.5 py-0.5 transition-colors motion-reduce:transition-none",
            g?.type === type
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground",
          )}
        >
          {type === "pointer" ? t.pointer : t.keyboard}
        </span>
      ))}
    </div>
  )
}

type ViewProps = {
  run: Run | null
  result: Result | null
  checking: boolean
  t: T
}

// ---------------------------------------------------------------------------
// Gauge: a ring shows how many rules passed, rules as chips
// ---------------------------------------------------------------------------

function GaugeView({ run, result, checking, t }: ViewProps) {
  const total = result?.rules.length ?? 4
  const share = result ? result.passed / total : 0
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="grid items-center gap-6 rounded-xl border bg-background p-6 sm:grid-cols-[auto_1fr]">
      <div className="relative mx-auto size-40">
        <svg
          viewBox="0 0 120 120"
          className="size-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="10"
            className="stroke-muted"
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - share)}
            className={cn(
              "transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none",
              checking && "opacity-0",
              result?.verdict === "human"
                ? "stroke-success"
                : result?.verdict === "mark"
                  ? "stroke-warning"
                  : "stroke-destructive",
            )}
          />
          {checking && (
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${c * 0.22} ${c}`}
              className="origin-center animate-spin stroke-primary [animation-duration:0.9s] [transform-box:fill-box] motion-reduce:[animation-duration:2.5s]"
            />
          )}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          {checking ? (
            <p className="text-sm font-medium text-muted-foreground">
              {t.checking}
              <span className="inline-block w-4 animate-pulse text-left motion-reduce:animate-none">
                …
              </span>
            </p>
          ) : (
            <div>
              <p className="text-3xl font-semibold tabular-nums">
                {result ? result.passed : "—"}
                <span className="text-base text-muted-foreground">
                  /{total}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">{t.passed}</p>
            </div>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4" aria-live="polite">
        <div className="flex flex-wrap items-center gap-2">
          <KindPill g={run?.gesture} t={t} />
          {run && (
            <span className="text-sm text-muted-foreground">{run.source}</span>
          )}
        </div>
        {run?.gesture.type === "pointer" && (
          <Sparkline trail={run.gesture.trail} className="h-12" />
        )}
        {checking ? (
          <>
            <div className="h-7 w-48 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
            <div className="flex flex-wrap gap-2">
              {[36, 24, 52, 40].map((w) => (
                <span
                  key={w}
                  className="h-7 animate-pulse rounded-full bg-muted motion-reduce:animate-none"
                  style={{ width: `${w * 0.25}rem` }}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{t.checkingNote}</p>
          </>
        ) : run && result ? (
          <>
            <p
              className={cn(
                "text-xl font-semibold",
                VERDICT_TEXT[result.verdict],
              )}
            >
              {t[result.verdict]}
            </p>
            <div className="flex flex-wrap gap-2">
              {result.rules.map((rule) => (
                <span
                  key={rule.label}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
                    rule.ok
                      ? "border-success/30 bg-success/10"
                      : result.verdict === "mark"
                        ? "border-warning/30 bg-warning/10"
                        : "border-destructive/30 bg-destructive/10",
                  )}
                >
                  <span aria-hidden="true">{rule.ok ? "✓" : "✕"}</span>
                  {rule.label}
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {rule.value}
                  </span>
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              {note(run, result, t)}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{t.waiting}</p>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Demo
// ---------------------------------------------------------------------------

/**
 * How the check works: gesture, record, rules, verdict. Live: the slider and
 * the bot buttons feed the same check, a ring shows how many rules passed.
 */
export function SlideToConfirmFlowDemo() {
  const t = content[useLocale() as Locale]
  const [run, setRun] = useState<Run | null>(null)
  const [checking, setChecking] = useState(false)
  const result = run && !checking ? analyze(run.gesture, t) : null

  // Pretend the record goes to the server: the slider and the gauge show a
  // loader until the answer comes back
  const check = (next: Run) => {
    setRun(next)
    setChecking(true)
    return new Promise<void>((resolve) =>
      setTimeout(() => {
        setChecking(false)
        resolve()
      }, 1100),
    )
  }

  return (
    <div className="flex w-full flex-col gap-6 px-4">
      <div className="flex flex-col items-center gap-3">
        <SlideToConfirm
          label={t.slide}
          completedLabel={t.done}
          resetAfter={1500}
          onComplete={(gesture) => check({ gesture, source: t.you })}
        />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-muted-foreground">{t.compare}</span>
          {(Object.keys(BOTS) as Bot[]).map((bot) => (
            <Button
              key={bot}
              size="sm"
              variant="outline"
              disabled={checking}
              onClick={() =>
                check({ gesture: BOTS[bot](), source: t.bots[bot], bot })
              }
            >
              {t.bots[bot]}
            </Button>
          ))}
        </div>
      </div>

      <GaugeView run={run} result={result} checking={checking} t={t} />

      <p className="text-center text-xs text-muted-foreground">
        {t.serverNote}
      </p>
    </div>
  )
}
