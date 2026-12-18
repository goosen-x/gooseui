import { Label } from "@/registry/gooseui/ui/label"
import { Radio } from "@/registry/gooseui/ui/radio"

export default function Example() {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-sm font-medium">Choose a plan</legend>
      <div className="flex items-center gap-2">
        <Radio id="basic" name="plan" value="basic" defaultChecked />
        <Label htmlFor="basic">Basic</Label>
      </div>
      <div className="flex items-center gap-2">
        <Radio id="pro" name="plan" value="pro" />
        <Label htmlFor="pro">Pro</Label>
      </div>
    </fieldset>
  )
}
