import { Button } from "@/registry/gooseui/ui/button"

// Static open state for the catalog card: a dimmed page with the dialog panel
// on top. The live dialog opens in the top layer, so the card only showed its
// trigger button before. Sized for a preview area of about 172 x 113px.
export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-[13rem] rounded-md bg-foreground/10 p-2"
    >
      <div className="rounded-md border bg-background p-2.5 shadow-lg">
        <div className="text-xs font-semibold">Delete project?</div>
        <p className="mt-0.5 text-[0.6875rem] leading-snug text-muted-foreground">
          This cannot be undone.
        </p>
        <div className="mt-2 flex justify-end gap-1.5">
          <Button
            size="sm"
            variant="outline"
            tabIndex={-1}
            className="h-6 px-2 text-xs"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="destructive"
            tabIndex={-1}
            className="h-6 px-2 text-xs"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  )
}
