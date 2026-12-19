import { Button } from "@/registry/gooseui/ui/button"

// Static open state: the trigger with its menu below it, one item highlighted.
// Sized for a preview area of about 172 x 113px.
export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="flex w-full max-w-[10rem] flex-col items-start gap-1 text-xs"
    >
      <Button
        size="sm"
        variant="outline"
        tabIndex={-1}
        className="h-6 px-2 text-xs"
      >
        My account
      </Button>
      <div className="w-full rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
        <div className="px-2 py-0.5">Profile</div>
        <div className="rounded-sm bg-accent px-2 py-0.5 text-accent-foreground">
          Settings
        </div>
        <div className="my-1 h-px bg-border" />
        <div className="px-2 py-0.5 text-destructive">Log out</div>
      </div>
    </div>
  )
}
