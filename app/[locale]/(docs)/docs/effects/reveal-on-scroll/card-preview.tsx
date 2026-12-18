import { ImageIcon, Layers, Type } from "lucide-react"
import { RevealOnScrollStyles } from "@/registry/gooseui/effects/reveal-on-scroll"

const rows = [
  { Icon: Layers, width: "65%" },
  { Icon: ImageIcon, width: "45%" },
  { Icon: Type, width: "55%" },
]

const css = `
  @media (prefers-reduced-motion: no-preference) {
    /* The preview clips overflow, so track the outer link against the page. */
    @supports (animation-timeline: view()) {
      a:has([data-reveal-preview]) { view-timeline-name: --reveal-card; }
      [data-reveal-preview] > div {
        animation: reveal-up linear both;
        animation-timeline: --reveal-card;
        animation-range: entry 0% entry 65%;
      }
      [data-reveal-preview] > div:nth-child(2) { animation-range: entry 10% entry 75%; }
      [data-reveal-preview] > div:nth-child(3) { animation-range: entry 20% entry 85%; }
    }
    a:is(:hover, :focus-visible) [data-reveal-preview] > div {
      animation: reveal-preview-replay .5s cubic-bezier(.2,.8,.2,1) backwards;
    }
    a:is(:hover, :focus-visible) [data-reveal-preview] > div:nth-child(2) { animation-delay: .09s; }
    a:is(:hover, :focus-visible) [data-reveal-preview] > div:nth-child(3) { animation-delay: .18s; }
    @keyframes reveal-preview-replay {
      from { opacity: .15; transform: translateY(.875rem); }
    }
  }
`

export default function CardPreview() {
  return (
    <>
      <style href="gooseui-reveal-preview" precedence="default">
        {css}
      </style>
      <RevealOnScrollStyles />
      <div
        aria-hidden="true"
        data-reveal-preview=""
        className="grid w-full max-w-36 gap-1.5"
      >
        {rows.map(({ Icon, width }) => (
          <div
            key={width}
            className="flex h-7 items-center gap-2 rounded-md border bg-background px-2 shadow-xs"
          >
            <Icon className="size-3.5 text-primary" />
            <span
              className="h-1.5 rounded-full bg-foreground/30"
              style={{ width }}
            />
          </div>
        ))}
      </div>
    </>
  )
}
