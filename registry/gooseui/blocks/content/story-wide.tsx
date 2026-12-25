import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type StoryWideProps = {
  title?: ReactNode
  paragraphs?: string[]
  points?: string[]
  /** `null` leaves the text alone */
  image?: { src: string; alt: string } | null
  action?: { label: string; href: string }
  className?: string
}

/** Title on the left, text on the right and a wide photo under them. */
export function StoryWide({
  title = "We roast twice a week",
  paragraphs = [
    "Green beans arrive in small lots. We roast them on Tuesdays and Fridays, then let them rest for a few days.",
    "The roast date is on every bag, so you always know what you are brewing.",
  ],
  points = ["Beans for espresso and filter", "Grinding for your brewer"],
  image = {
    src: "/blocks/presets/coffee/machine.webp",
    alt: "Espresso machine at work",
  },
  action,
  className,
}: StoryWideProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div className="grid gap-x-16 @4xl:grid-cols-2">
        <h2
          id={id}
          className="mb-6 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
        >
          {title}
        </h2>
        <div>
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
      </div>
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="mt-10 aspect-[4/3] w-full rounded-xl object-cover @3xl:mt-14 @3xl:aspect-[5/2]"
        />
      )}
    </section>
  )
}
