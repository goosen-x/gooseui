import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/registry/gooseui/ui/timeline"

export default function Example() {
  return (
    <Timeline>
      <TimelineItem status="completed">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineContent>
          <TimelineTime dateTime="2026-03-03T09:12">Mar 3, 09:12</TimelineTime>
          <TimelineTitle>Order placed</TimelineTitle>
          <TimelineDescription>Payment confirmed.</TimelineDescription>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineContent>
          <TimelineTitle>On the way</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineContent>
          <TimelineTitle>Delivered</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  )
}
