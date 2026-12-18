import { Gauge } from "@/registry/gooseui/ui/gauge"

const meters = [
  { label: "Score", value: 72, variant: "arc", thickness: 12 },
  { label: "Load", value: 38, variant: "bar", thickness: 6 },
] as const

export default function CardPreview() {
  return (
    <div className="grid w-full max-w-44 grid-cols-2 gap-3">
      {meters.map((meter) => (
        <div
          key={meter.label}
          className="grid min-w-0 justify-items-center gap-1"
        >
          <span className="text-[.625rem] text-muted-foreground">
            {meter.label}
          </span>
          <span className="text-base leading-none font-semibold tabular-nums">
            {meter.value}
          </span>
          <div className="flex h-10 w-full max-w-18 items-center">
            <Gauge {...meter} showValue={false} showLevel={false} />
          </div>
        </div>
      ))}
    </div>
  )
}
