import { ChevronLeft, ChevronRight } from "lucide-react"

const cell = "flex size-6 items-center justify-center rounded-md text-[10px]"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <div className="flex items-center gap-0.5">
        <span className={cell}>
          <ChevronLeft className="size-3" />
        </span>
        <span className={cell}>1</span>
        <span className={`${cell} text-muted-foreground`}>…</span>
        <span className={`${cell} border bg-background shadow-xs`}>5</span>
        <span className={cell}>6</span>
        <span className={`${cell} text-muted-foreground`}>…</span>
        <span className={cell}>20</span>
        <span className={cell}>
          <ChevronRight className="size-3" />
        </span>
      </div>
    </div>
  )
}
