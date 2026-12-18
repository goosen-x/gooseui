import { Label } from "@/registry/gooseui/ui/label"
import { Radio } from "@/registry/gooseui/ui/radio"

export default function Example() {
  return (
    <fieldset>
      <legend>Choose a plan</legend>
      <div>
        <Radio id="basic" name="plan" value="basic" defaultChecked />
        <Label htmlFor="basic">Basic</Label>
      </div>
      <div>
        <Radio id="pro" name="plan" value="pro" />
        <Label htmlFor="pro">Pro</Label>
      </div>
    </fieldset>
  )
}
