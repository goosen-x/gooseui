import {
  FloatingLabelInput,
  FloatingLabelTextarea,
} from "@/registry/gooseui/ui/floating-label-input"

export default function Example() {
  return (
    <form className="grid gap-4">
      <FloatingLabelInput label="Email" type="email" name="email" />
      <FloatingLabelTextarea label="Message" name="message" />
    </form>
  )
}
