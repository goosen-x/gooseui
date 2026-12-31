import { ChevronDown, X } from "lucide-react"

const rows = [
  ["Status", "is", "Published"],
  ["Price", "is at least", "100"],
]

export default function CardPreview() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-1.5 text-[0.6875rem]">
      {rows.map(([field, operator, value]) => (
        <div
          key={field}
          className="grid grid-cols-[1fr_1fr_1fr_1rem] items-center gap-1"
        >
          {[field, operator, value].map((text) => (
            <span
              key={text}
              className="flex items-center justify-between gap-1 rounded-md border bg-card px-1.5 py-1"
            >
              <span className="truncate">{text}</span>
              <ChevronDown className="size-2.5 shrink-0 text-muted-foreground" />
            </span>
          ))}
          <X className="size-3 text-muted-foreground" />
        </div>
      ))}
      <span className="flex items-center gap-2 text-[0.625rem] text-muted-foreground uppercase before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
        or
      </span>
    </div>
  )
}
