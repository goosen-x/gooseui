import { SplitButton } from "@/registry/gooseui/ui/split-button"

export default function CardPreview() {
  return (
    <div className="flex size-full items-center justify-center p-4" inert>
      <SplitButton
        actions={[{ id: "copy", label: "Save a copy" }]}
        tabIndex={-1}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="size-4"
          aria-hidden="true"
        >
          <path d="m5 12 4 4L19 6" />
        </svg>
        Save
      </SplitButton>
    </div>
  )
}
