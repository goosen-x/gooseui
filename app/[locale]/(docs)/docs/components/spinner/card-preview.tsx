import { Spinner } from "@/registry/gooseui/ui/spinner"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center gap-5"
      aria-hidden="true"
    >
      <Spinner className="size-4" />
      <Spinner className="size-6 text-muted-foreground" />
      <Spinner className="size-8 text-primary" />
    </div>
  )
}
