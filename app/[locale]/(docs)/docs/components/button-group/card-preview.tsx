import { Button } from "@/registry/gooseui/ui/button"
import { ButtonGroup } from "@/registry/gooseui/ui/button-group"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-2 p-3"
      aria-hidden="true"
    >
      <ButtonGroup role="none">
        {["Day", "Week", "Month"].map((l) => (
          <Button
            key={l}
            variant="outline"
            size="sm"
            tabIndex={-1}
            className="h-7 px-3 text-[11px]"
          >
            {l}
          </Button>
        ))}
      </ButtonGroup>
      <ButtonGroup role="none" orientation="vertical" className="w-24">
        {["Save", "Cancel"].map((l) => (
          <Button
            key={l}
            variant="secondary"
            size="sm"
            tabIndex={-1}
            className="h-7 text-[11px]"
          >
            {l}
          </Button>
        ))}
      </ButtonGroup>
    </div>
  )
}
