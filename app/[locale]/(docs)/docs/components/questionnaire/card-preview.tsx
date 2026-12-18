import { Progress } from "@/registry/gooseui/ui/progress"

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 space-y-1.5 rounded-lg border bg-card p-2 text-card-foreground">
      <div className="flex items-center gap-2">
        <Progress
          aria-label="Question progress"
          value={1}
          max={3}
          className="h-1"
        />
        <span className="shrink-0 text-[.625rem] text-muted-foreground tabular-nums">
          1 / 3
        </span>
      </div>
      <p className="text-[.6875rem] leading-tight font-semibold">
        What are you building?
      </p>
      <div className="space-y-1">
        {["Build a product", "Launch a website"].map((label, index) => (
          <div
            key={label}
            data-selected={index === 0 || undefined}
            className="group/choice flex items-center gap-1.5 rounded-md border bg-background px-1.5 py-0.5 text-[.625rem] leading-4 font-medium data-selected:border-primary/60 data-selected:bg-primary/5"
          >
            <span className="size-2.5 shrink-0 rounded-full border border-muted-foreground/60 group-data-selected/choice:border-primary group-data-selected/choice:bg-primary" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
