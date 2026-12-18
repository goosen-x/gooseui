import { LoadingOverlay } from "@/registry/gooseui/ui/loading-overlay"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-4"
      aria-hidden="true"
    >
      <LoadingOverlay
        loading
        variant="dots"
        delay={0}
        className="w-full max-w-48 rounded-lg"
      >
        <div className="space-y-2 rounded-lg border bg-card p-3 shadow-sm">
          <div className="h-2.5 w-2/3 rounded-sm bg-foreground/20" />
          <div className="h-2 w-full rounded-sm bg-foreground/10" />
          <div className="h-2 w-5/6 rounded-sm bg-foreground/10" />
          <div className="ml-auto h-5 w-14 rounded-md bg-primary" />
        </div>
      </LoadingOverlay>
    </div>
  )
}
