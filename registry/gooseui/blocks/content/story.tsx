import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type StoryProps = {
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

/** Text next to one large picture. */
export function Story({
  title = "We roast twice a week",
  paragraphs = [
    "Green beans arrive in small lots. We roast them on Tuesdays and Fridays, then let them rest for a few days.",
    "The roast date is on every bag, so you always know what you are brewing.",
  ],
  points = ["Beans for espresso and filter", "Grinding for your brewer"],
  image = {
    src: "/blocks/presets/coffee/beans.webp",
    alt: "Roasted coffee beans",
  },
  action,
  reverse = false,
  className,
}: StoryProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div
        className={cn(
          "grid items-center gap-8 @3xl:gap-16",
          image && "@3xl:grid-cols-2",
        )}
      >
        <div>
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
              "aspect-[4/3] w-full rounded-xl object-cover @3xl:aspect-[5/6] @3xl:max-h-[38rem]",
              reverse && "@3xl:order-first",
            )}
          />
        )}
      </div>
    </section>
  )
}
