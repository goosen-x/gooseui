import { ScrollContainer } from "@/registry/gooseui/ui/scroll-container"

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export default function Example() {
  return (
    <ScrollContainer height="12rem">
      <div className="space-y-4 p-4">
        {days.map((day) => (
          <p key={day} className="text-sm">
            {day}: two meetings, one review, a walk at lunch.
          </p>
        ))}
      </div>
    </ScrollContainer>
  )
}
