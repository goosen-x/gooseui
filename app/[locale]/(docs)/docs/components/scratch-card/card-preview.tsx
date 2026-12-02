import { Ticket } from "lucide-react"

export default function CardPreview() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative h-24 w-44 overflow-hidden rounded-lg border bg-card shadow-xs">
        <div className="flex h-full flex-col items-center justify-center gap-0.5">
          <span className="text-2xl font-bold tracking-tight">-40%</span>
          <span className="rounded border border-dashed px-1.5 font-mono text-[9px] tracking-widest text-muted-foreground">
            GOOSE40
          </span>
        </div>
        <div
          className="absolute inset-0 bg-muted"
          style={{
            clipPath:
              "polygon(34% 0, 100% 0, 100% 100%, 54% 100%, 34% 62%, 52% 40%)",
          }}
        >
          <div className="flex h-full items-center justify-center pl-12 text-muted-foreground">
            <Ticket className="size-5" />
          </div>
        </div>
      </div>
    </div>
  )
}
