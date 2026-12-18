import {
  Trace,
  TraceDescription,
  TraceItem,
  TraceTitle,
  TraceTrigger,
} from "@/registry/gooseui/ui/trace"

const entries = [
  {
    title: "Read design.json",
    description: "Success · 42 lines",
    status: "success",
  },
  { title: "Prepare report", description: "Running", status: "running" },
] as const

export default function CardPreview() {
  return (
    <Trace className="w-full max-w-48 gap-1.5 [&_[data-slot=trace-indicator]]:size-3 [&_[data-slot=trace-chevron]]:size-3">
      {entries.map(({ title, description, status }) => (
        <TraceItem key={title} status={status}>
          <TraceTrigger tabIndex={-1} className="gap-1 px-1.5 py-1.5">
            <TraceTitle className="text-[.6875rem] leading-4">
              {title}
            </TraceTitle>
            <TraceDescription className="text-[.625rem] leading-3">
              {description}
            </TraceDescription>
          </TraceTrigger>
        </TraceItem>
      ))}
    </Trace>
  )
}
