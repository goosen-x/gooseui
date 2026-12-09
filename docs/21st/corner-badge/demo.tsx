import type { CSSProperties } from "react"
import { CornerBadge } from "./corner-badge"

// Artwork is drawn from theme colors (no third-party images), so it follows dark mode
const chart = (n: number) => `var(--color-chart-${n}, var(--color-primary))`
const art = (a: number, b: number): CSSProperties => ({
  backgroundImage: `linear-gradient(135deg, ${chart(a)}, ${chart(b)})`,
})

// Cards have a fill and no border: the photo variant cuts the corner out of it
const card =
  "relative flex min-h-[260px] flex-col rounded-3xl bg-muted p-6 text-foreground"

const gradient = {
  "--corner-badge-bg":
    "linear-gradient(135deg, var(--color-chart-1), var(--color-chart-4))",
  "--corner-badge-fg": "var(--color-background)",
} as CSSProperties

function ArrowUpRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  )
}

function Headphones() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-14"
    >
      <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
    </svg>
  )
}

export default function CornerBadgeDemo() {
  return (
    <div className="flex min-h-[520px] h-svh w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="grid w-full max-w-5xl gap-5 sm:grid-cols-2">
        {/* Mentor: round photo set into the top left corner */}
        <div className={card}>
          <CornerBadge
            variant="photo"
            corner="tl"
            size={104}
            gap={6}
            interactive
          >
            <span
              role="img"
              aria-label="Elena Park"
              className="flex size-full items-center justify-center text-3xl font-semibold text-background"
              style={art(1, 2)}
            >
              EP
            </span>
          </CornerBadge>
          <div className="ml-[100px] flex min-h-[80px] flex-col justify-center">
            <p className="text-lg leading-tight font-semibold">Elena Park</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Product design mentor
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Ten years at Figma and Linear. Reviews portfolios and runs mock
            interviews every week.
          </p>
          <div className="mt-auto flex items-center justify-between pt-4">
            <span className="text-sm font-medium">4.9 · 312 sessions</span>
            <button
              type="button"
              className="h-9 cursor-pointer rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity outline-none hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              Book a call
            </button>
          </div>
        </div>

        {/* Article: the corner badge is the link */}
        <div className={card}>
          <CornerBadge color="foreground" size={52} interactive>
            <a
              href="#article"
              aria-label="Read: Designing for the first five minutes"
              className="flex size-full cursor-pointer items-center justify-center rounded-[inherit] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <ArrowUpRight />
            </a>
          </CornerBadge>
          <span className="w-fit rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Onboarding
          </span>
          <h3 className="mt-3 mr-14 text-xl leading-snug font-semibold">
            Designing for the first five minutes
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            What we learned from rebuilding onboarding for 40 SaaS products.
          </p>
          <p className="mt-auto pt-4 text-sm text-muted-foreground">
            8 min read · Dec 2026
          </p>
        </div>

        {/* Product: rounded photo set into the bottom right corner */}
        <div className={card}>
          <CornerBadge
            variant="photo"
            corner="br"
            shape="rounded"
            size={116}
            gap={6}
            radius={28}
            notch={20}
            interactive
          >
            <span
              role="img"
              aria-label="Aura One headphones"
              className="flex size-full items-center justify-center text-background"
              style={art(4, 5)}
            >
              <Headphones />
            </span>
          </CornerBadge>
          <span className="w-fit rounded-full bg-destructive/15 px-2.5 py-0.5 text-xs font-semibold text-destructive">
            −25% today
          </span>
          <p className="mt-3 text-lg leading-tight font-semibold">Aura One</p>
          <p className="mt-1 mr-24 text-sm text-muted-foreground">
            Wireless, 40 h battery, adaptive noise cancelling.
          </p>
          <div className="mt-auto pt-4 pr-[124px]">
            <span className="text-3xl font-bold tracking-tight">$179</span>
            <s className="ml-2 text-sm text-muted-foreground">$239</s>
          </div>
        </div>

        {/* Plan: gradient badge with a label */}
        <div className={card}>
          <CornerBadge size={64} style={gradient} interactive>
            <span className="text-xs font-bold tracking-wide uppercase">
              Pro
            </span>
          </CornerBadge>
          <p className="text-sm font-medium text-muted-foreground">Team plan</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">
            $24<span className="text-base font-medium text-muted-foreground">/seat</span>
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <li>Unlimited projects and guests</li>
            <li>SSO and audit log</li>
            <li>Priority support in 2 hours</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
