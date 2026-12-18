import { Button } from "@/registry/gooseui/ui/button"
import { ButtonGroup } from "@/registry/gooseui/ui/button-group"

export default function Example() {
  return (
    <ButtonGroup aria-label="Range">
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  )
}
