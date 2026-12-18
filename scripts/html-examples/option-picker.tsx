import { OptionPicker } from "@/registry/gooseui/ui/option-picker"

const plans = [
  { value: "starter", label: "Starter", description: "1 seat" },
  { value: "team", label: "Team", description: "Up to 10 seats" },
  { value: "studio", label: "Studio", description: "Unlimited" },
]

// A Server Component: the value lives in the radio inputs
export default function Example() {
  return (
    <form action="/checkout">
      <OptionPicker
        aria-label="Plan"
        name="plan"
        variant="segment"
        options={plans}
        defaultValue="team"
      />
    </form>
  )
}
