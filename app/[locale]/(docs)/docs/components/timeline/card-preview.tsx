import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineItem,
  TimelineMarker,
  type TimelineStatus,
  TimelineTitle,
} from "@/registry/gooseui/ui/timeline"

const steps: { title: string; status: TimelineStatus }[] = [
  { title: "Placed", status: "completed" },
  { title: "Shipped", status: "current" },
  { title: "Delivered", status: "upcoming" },
]

export default function CardPreview() {
  return (
    <Timeline className="w-full max-w-36 [--timeline-gap:.625rem] [--timeline-marker:1.25rem]">
      {steps.map((step, index) => (
        <TimelineItem key={step.title} status={step.status}>
          <TimelineMarker className="[&_svg]:size-3" />
          {index < steps.length - 1 && (
            <TimelineConnector className="my-0.5! min-h-2.5!" />
          )}
          <TimelineContent className="p-0!">
            <TimelineTitle className="text-xs leading-5">
              {step.title}
            </TimelineTitle>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
