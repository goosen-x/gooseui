import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type StoryPanelProps = {
  title?: ReactNode
  paragraphs?: string[]
  points?: string[]
  /** `null` leaves the text alone */
  image?: { src: string; alt: string } | null
  action?: { label: string; href: string }
  /** Puts the picture on the left on wide screens */
  reverse?: boolean
  className?: string
}

/** Text in a tinted panel, the photo fills the other half to the edge. */
export function StoryPanel({
  title = "We roast twice a week",
  paragraphs = [
    "Green beans arrive in small lots. We roast them on Tuesdays and Fridays, then let them rest for a few days.",
    "The roast date is on every bag, so you always know what you are brewing.",
  ],
  points = ["Beans for espresso and filter", "Grinding for your brewer"],
  image = {
    src: "/blocks/presets/coffee/filter.webp",
    alt: "Coffee brewed through a paper filter",
  },
  action,
  reverse = false,
  className,
}: StoryPanelProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div
        className={cn(
          "grid overflow-hidden rounded-xl bg-primary/8",
          image && "@3xl:grid-cols-2",
        )}
      >
        <div className="self-center p-7 @3xl:p-12">
          <h2
            id={id}
            className="mb-6 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
          >
            {title}
          </h2>
          <div className="max-w-[60ch] space-y-4 text-lg leading-relaxed text-pretty">
            {paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          {points.length > 0 && (
            <ul className="mt-6 space-y-3">
              {points.map((point) => (
                <li key={point} className="flex gap-3">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-primary"
                  />
                  {point}
                </li>
              ))}
            </ul>
          )}
          {action && (
            <Button asChild size="lg" className="mt-8">
              <a href={action.href}>{action.label}</a>
            </Button>
          )}
        </div>
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            className={cn(
              "aspect-[4/3] size-full object-cover @3xl:aspect-auto @3xl:min-h-[30rem]",
              reverse && "@3xl:order-first",
            )}
          />
        )}
      </div>
    </section>
  )
}
