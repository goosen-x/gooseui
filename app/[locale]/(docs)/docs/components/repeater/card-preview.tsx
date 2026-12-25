import { ArrowDown, ArrowUp, ChevronRight, Trash2 } from "lucide-react"

export default function CardPreview() {
  return (
    <div className="flex w-full max-w-56 flex-col gap-1.5 text-xs">
      {["Spring auction", "Price guide", "Dealer"].map((title, index) => (
        <div
          key={title}
          className="flex items-center gap-1.5 rounded-md border bg-card px-2 py-1.5"
        >
          <ChevronRight className="size-3 text-muted-foreground" />
          <span className="text-muted-foreground tabular-nums">
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
          <ArrowUp className="size-3 text-muted-foreground" />
          <ArrowDown className="size-3 text-muted-foreground" />
          <Trash2 className="size-3 text-muted-foreground" />
        </div>
      ))}
    </div>
  )
}
