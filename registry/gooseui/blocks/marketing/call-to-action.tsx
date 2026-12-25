import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

type Action = { label: string; href: string }
export type CallToActionProps = {
  title?: ReactNode
  description?: ReactNode
  action?: Action
  secondary?: Action
  image?: { src: string; alt: string }
  className?: string
}

/** One clear step on a panel in the primary color. */
export function CallToAction({
  title = "Take the beans home",
  description = "We will grind them for your brewer and write down the recipe.",
  action = { label: "Choose a shop", href: "#locations" },
  secondary,
  image,
  className,
}: CallToActionProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div
        className={cn(
          // A slightly darker primary keeps body text readable in light themes.
          "grid overflow-hidden rounded-xl bg-(--panel) text-primary-foreground [--panel:color-mix(in_oklab,var(--primary),black_16%)] dark:[--panel:var(--primary)]",
          image && "@3xl:grid-cols-[3fr_2fr]",
        )}
      >
        <div className="p-7 @3xl:p-12">
          <h2
            id={id}
            className="text-3xl leading-tight font-semibold tracking-tight text-balance @3xl:text-5xl"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-4 max-w-[52ch] text-lg text-pretty">
              {description}
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="bg-primary-foreground text-(--panel) hover:bg-primary-foreground/90"
            >
              <a href={action.href}>{action.label}</a>
            </Button>
            {secondary && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:bg-transparent"
              >
                <a href={secondary.href}>{secondary.label}</a>
              </Button>
            )}
          </div>
        </div>
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            className="aspect-[16/10] size-full object-cover @3xl:aspect-auto @3xl:max-h-[26rem]"
          />
        )}
      </div>
    </section>
  )
}
