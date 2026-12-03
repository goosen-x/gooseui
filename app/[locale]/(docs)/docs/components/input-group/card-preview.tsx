import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/registry/gooseui/ui/input-group"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col justify-center gap-2 p-4"
      aria-hidden="true"
    >
      <InputGroup className="h-8">
        <InputGroupAddon className="px-2">
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          tabIndex={-1}
          readOnly
          placeholder="Search…"
          className="text-xs"
        />
      </InputGroup>
      <InputGroup className="h-8">
        <InputGroupAddon className="px-2">
          <InputGroupText className="text-xs">https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          tabIndex={-1}
          readOnly
          placeholder="example"
          className="text-xs"
        />
      </InputGroup>
    </div>
  )
}
