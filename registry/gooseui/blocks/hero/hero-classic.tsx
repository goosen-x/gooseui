import { AudioLines, Play } from "lucide-react"
import { type ReactNode, useId } from "react"
import { Button } from "@/registry/gooseui/ui/button"

type HeroClassicProps = {
  label?: string
  /** Icon before the label. Pass null to hide it */
  icon?: ReactNode
  title?: ReactNode
  description?: string
  actions?: ReactNode
  artwork?: ReactNode
}

export function HeroClassic({
  label = "Arkelmo Records",
  icon = <AudioLines aria-hidden="true" className="size-6 text-primary" />,
  title = "Quiet Waves",
  description = "Six pieces for piano and the sounds of the North Sea, pressed on vinyl.",
  actions,
  artwork = <RecordSleeve />,
}: HeroClassicProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="classic-hero bg-background text-foreground"
    >
      <div className="classic-hero-layout">
        <div className="classic-copy">
          {label && (
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[.16em] uppercase">
              {icon}
              {label}
            </p>
          )}
          <h1 id={id}>{title}</h1>
          {description && (
            <p className="max-w-[32ch] text-[clamp(1rem,1.65cqi,1.25rem)] leading-[1.35] text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            {actions ?? <RecordActions />}
          </div>
        </div>
        {artwork}
      </div>
    </section>
  )
}

export function RecordActions({
  listen = "Listen now",
  vinyl = "Get the vinyl",
} = {}) {
  return (
    <>
      <Button
        type="button"
        size="lg"
        className="h-11 motion-reduce:transition-none motion-reduce:scale-100"
      >
        <Play aria-hidden="true" className="size-4 fill-current" />
        {listen}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="h-11 motion-reduce:transition-none motion-reduce:scale-100"
      >
        {vinyl}
      </Button>
    </>
  )
}

function RecordSleeve() {
  return (
    <div className="classic-record" aria-hidden="true">
      <div className="classic-vinyl" />
      <div className="classic-sleeve" />
    </div>
  )
}
