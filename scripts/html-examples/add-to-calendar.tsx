import { AddToCalendar } from "@/registry/gooseui/ui/add-to-calendar"

export default function Example() {
  return (
    <AddToCalendar
      event={{
        uid: "meetup-2027-04@example.com",
        title: "Design systems meetup",
        start: "2027-04-15T19:00:00+02:00",
        duration: 120,
        location: "Main hall, 12 Example Street",
        reminder: 60,
      }}
    />
  )
}
