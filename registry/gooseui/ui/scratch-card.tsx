import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  ScratchCardController,
  type ScratchCardHandle,
  type ScratchCardTrigger,
} from "@/registry/gooseui/ui/scratch-card.client"

export type {
  ScratchCardHandle,
  ScratchCardTrigger,
} from "@/registry/gooseui/ui/scratch-card.client"

export type ScratchCardFinish = "foil" | "silver" | "gold" | "holographic"

export type ScratchCardProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children" | "onReveal"
> & {
  /** The hidden content under the scratch layer */
  children: React.ReactNode
  /** `foil` uses shadcn tokens; the others are decorative palettes set by CSS variables */
  finish?: ScratchCardFinish
  /** Text on the layer. An empty string hides it */
  label?: string
  /** Accessible name and text of the keyboard "reveal" button */
  revealLabel?: string
  /** Eraser diameter in CSS pixels */
  brushSize?: number
  /** `press` erases while a pointer is down; `hover` also erases under a moving mouse (touch always drags) */
  trigger?: ScratchCardTrigger
  /** Share of the layer (0..1) that is erased before the rest fades out */
  threshold?: number
  /** Soft glint across the layer until the first scratch */
  shimmer?: boolean
  /** Small flakes that fly off the eraser */
  flakes?: boolean
  /** Milliseconds after a reveal before the layer comes back; 0 keeps it revealed */
  resetDelay?: number
  /** Called with the erased share (0..1) while scratching, at most every ~120 ms */
  onScratch?: (progress: number) => void
  onReveal?: () => void
  /** `reveal()` and `reset()` */
  ref?: React.Ref<ScratchCardHandle>
}

// Colors are custom properties so a card can override any of them with `style`.
const STYLES = `
[data-slot="scratch-card"] {
  --scratch-1: color-mix(in oklab, var(--foreground) 16%, var(--muted));
  --scratch-2: var(--muted);
  --scratch-3: color-mix(in oklab, var(--foreground) 8%, var(--muted));
  --scratch-4: color-mix(in oklab, var(--foreground) 22%, var(--muted));
  --scratch-text: var(--muted-foreground);
  --scratch-shine: color-mix(in oklab, var(--background) 55%, transparent);
}
[data-slot="scratch-card"][data-finish="silver"] {
  --scratch-1: oklch(0.86 0.005 250);
  --scratch-2: oklch(0.96 0.004 250);
  --scratch-3: oklch(0.78 0.008 250);
  --scratch-4: oklch(0.92 0.005 250);
  --scratch-text: oklch(0.38 0.01 250);
  --scratch-shine: oklch(1 0 0 / 0.5);
}
[data-slot="scratch-card"][data-finish="gold"] {
  --scratch-1: oklch(0.8 0.13 85);
  --scratch-2: oklch(0.92 0.12 95);
  --scratch-3: oklch(0.72 0.14 75);
  --scratch-4: oklch(0.86 0.13 88);
  --scratch-text: oklch(0.4 0.08 70);
  --scratch-shine: oklch(1 0.05 95 / 0.55);
}
[data-slot="scratch-card"][data-finish="holographic"] {
  --scratch-1: oklch(0.85 0.1 340);
  --scratch-2: oklch(0.88 0.1 200);
  --scratch-3: oklch(0.9 0.12 120);
  --scratch-4: oklch(0.84 0.11 290);
  --scratch-text: oklch(0.4 0.05 290);
  --scratch-shine: oklch(1 0 0 / 0.55);
}
[data-slot="scratch-card-layer"] {
  background: linear-gradient(135deg, var(--scratch-1), var(--scratch-2) 35%, var(--scratch-3) 65%, var(--scratch-4));
  transition: opacity 500ms ease, visibility 0s linear 0s;
}
[data-slot="scratch-card"][data-ready] [data-slot="scratch-card-layer"] {
  background: none;
}
[data-slot="scratch-card"][data-ready] [data-slot="scratch-card-fallback-label"] {
  display: none;
}
[data-slot="scratch-card"][data-state="revealed"] [data-slot="scratch-card-layer"] {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 500ms ease, visibility 0s linear 500ms;
}
[data-slot="scratch-card-shimmer"] {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  transition: opacity 300ms ease;
}
[data-slot="scratch-card-shimmer"]::before {
  content: "";
  position: absolute;
  inset: -10% auto -10% 0;
  width: 45%;
  background: linear-gradient(100deg, transparent, var(--scratch-shine), transparent);
  transform: translateX(-120%) skewX(-20deg);
  animation: gooseui-scratch-shimmer 3.2s ease-in-out infinite;
}
[data-slot="scratch-card"][data-touched] [data-slot="scratch-card-shimmer"] {
  opacity: 0;
}
@keyframes gooseui-scratch-shimmer {
  0% { transform: translateX(-120%) skewX(-20deg); }
  60%, 100% { transform: translateX(320%) skewX(-20deg); }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="scratch-card-layer"],
  [data-slot="scratch-card"][data-state="revealed"] [data-slot="scratch-card-layer"] {
    transition: none;
  }
  [data-slot="scratch-card-shimmer"] {
    display: none;
  }
}
`

/**
 * Content under an erasable layer, like a scratch-off ticket. The markup is
 * server-rendered with the content inert and hidden from assistive tech; a
 * small client island paints the layer on a canvas, erases it under the
 * pointer and un-hides the content on reveal. A keyboard-reachable button
 * reveals without scratching.
 */
export function ScratchCard({
  children,
  finish = "foil",
  label = "Scratch to reveal",
  revealLabel = "Reveal",
  brushSize = 24,
  trigger = "press",
  threshold = 0.6,
  shimmer = true,
  flakes = true,
  resetDelay = 0,
  onScratch,
  onReveal,
  ref,
  className,
  ...props
}: ScratchCardProps) {
  return (
    <div
      data-slot="scratch-card"
      data-finish={finish}
      data-trigger={trigger}
      data-state="idle"
      className={cn(
        "group/scratch relative isolate overflow-hidden rounded-xl border bg-card text-card-foreground",
        className,
      )}
      {...props}
    >
      <style href="gooseui-scratch-card" precedence="default">
        {STYLES}
      </style>
      <div
        data-slot="scratch-card-content"
        // Not focusable by Tab; receives focus after a keyboard reveal
        tabIndex={-1}
        inert
        aria-hidden="true"
        className="relative outline-none"
      >
        {children}
      </div>
      <div
        data-slot="scratch-card-layer"
        className="absolute inset-0 cursor-pointer touch-none select-none"
      >
        {label ? (
          <span
            data-slot="scratch-card-fallback-label"
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center px-4 text-center text-base font-semibold text-(--scratch-text)"
          >
            {label}
          </span>
        ) : null}
        <canvas
          data-slot="scratch-card-canvas"
          aria-hidden="true"
          className="absolute inset-0 size-full"
        />
        <canvas
          data-slot="scratch-card-flakes"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
        />
        {shimmer ? (
          <span data-slot="scratch-card-shimmer" aria-hidden="true" />
        ) : null}
        <button
          type="button"
          data-slot="scratch-card-reveal"
          className="pointer-events-none absolute right-2 bottom-2 cursor-pointer rounded-md border bg-background/90 px-2 py-1 text-xs font-medium text-foreground opacity-0 shadow-xs outline-none transition-opacity focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 group-hover/scratch:pointer-events-auto group-hover/scratch:opacity-100"
        >
          {revealLabel}
        </button>
      </div>
      <ScratchCardController
        handleRef={ref}
        finish={finish}
        label={label}
        brushSize={brushSize}
        trigger={trigger}
        threshold={threshold}
        flakes={flakes}
        resetDelay={resetDelay}
        onScratch={onScratch}
        onReveal={onReveal}
      />
    </div>
  )
}
