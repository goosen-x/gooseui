import { Pause, Play } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { Marquee } from "@/registry/gooseui/ui/marquee"

export type LogoMarqueeProps = {
  title?: ReactNode
  /** Without a picture the name is shown as text, after the mark if there is one */
  items?: {
    id: string
    name: string
    image?: string
    mark?: ReactNode
    href?: string
  }[]
  /** Accessible name of the pause switch */
  pauseLabel?: string
  className?: string
}

const demo = [
  { id: "studio", name: "Studio", mark: <DemoLogo className="size-6" /> },
  { id: "cloud", name: "Cloud", mark: <DemoLogo className="size-6" /> },
  { id: "pay", name: "Pay", mark: <DemoLogo className="size-6" /> },
  { id: "maps", name: "Maps", mark: <DemoLogo className="size-6" /> },
  { id: "care", name: "Care", mark: <DemoLogo className="size-6" /> },
  { id: "labs", name: "Labs", mark: <DemoLogo className="size-6" /> },
]

function Logo({
  name,
  image,
  mark,
}: {
  name: string
  image?: string
  mark?: ReactNode
}) {
  return image ? (
    <img
      src={image}
      alt={name}
      loading="lazy"
      className="h-8 w-auto max-w-40 object-contain"
    />
  ) : (
    <span className="flex items-center gap-2 text-xl font-semibold tracking-tight">
      {mark}
      {name}
    </span>
  )
}

/**
 * Logos in a slow moving row. It stops under the pointer, with the switch and
 * for people who ask for less motion.
 */
export function LogoMarquee({
  title = "Products by Arkelmo",
  items = demo,
  pauseLabel = "Stop the row",
  className,
}: LogoMarqueeProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn(
        "[&:has(:checked)_.gooseui-marquee-track]:[animation-play-state:paused]!",
        className,
      )}
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        {title && (
          <p id={id} className="text-lg text-balance text-muted-foreground">
            {title}
          </p>
        )}
        <label className="ms-auto grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border text-muted-foreground transition-colors hover:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring motion-reduce:hidden">
          <input
            type="checkbox"
            aria-label={pauseLabel}
            className="peer sr-only"
          />
          <Pause aria-hidden="true" className="size-4 peer-checked:hidden" />
          <Play
            aria-hidden="true"
            className="hidden size-4 peer-checked:block"
          />
        </label>
      </div>
      <Marquee
        pauseOnHover
        gap={64}
        duration={items.length * 6}
        // One copy may be narrower than the page, so short lists repeat more.
        repeat={Math.ceil(18 / items.length) + 1}
      >
        {items.map(({ id, href, ...logo }) =>
          href ? (
            <a
              key={id}
              href={href}
              className="shrink-0 rounded-sm py-3 whitespace-nowrap transition-colors hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <Logo {...logo} />
            </a>
          ) : (
            <div key={id} className="shrink-0 py-3 whitespace-nowrap">
              <Logo {...logo} />
            </div>
          ),
        )}
      </Marquee>
    </section>
  )
}
