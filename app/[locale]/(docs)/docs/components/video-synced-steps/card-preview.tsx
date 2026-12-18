import { Play } from "lucide-react"
import { useLocale } from "next-intl"

export default function CardPreview() {
  const steps =
    useLocale() === "ru"
      ? ["Рюкзак", "В дорогу", "Подъём", "Вершина"]
      : ["Pack", "On the road", "Climb", "Summit"]

  return (
    <div className="grid h-24 w-full max-w-48 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] overflow-hidden rounded-lg border bg-card">
      <div className="relative grid place-items-center overflow-hidden bg-muted">
        <img
          src="/demo/video-synced-steps/travel.webp"
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <span className="relative grid size-6 place-items-center rounded-full bg-black/60 text-white">
          <Play className="size-3 fill-current" aria-hidden="true" />
        </span>
        <div className="absolute inset-x-1.5 bottom-1.5 h-0.5 rounded-full bg-white/40">
          <div className="h-full w-[8%] rounded-full bg-white" />
        </div>
      </div>
      <ol className="flex min-w-0 flex-col justify-center gap-0.5 p-1 text-[.5625rem] leading-3">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === 0 ? "step" : undefined}
            className="relative overflow-hidden rounded px-1.5 py-0.5 text-muted-foreground aria-[current=step]:bg-primary/10 aria-[current=step]:font-medium aria-[current=step]:text-primary"
          >
            {step}
            {index === 0 && (
              <span className="absolute bottom-0 left-0 h-px w-1/3 bg-primary" />
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
