import { Button } from "@/registry/gooseui/ui/button"

// Static open state: the panel slides over the page from the inline end.
// Sized for a preview area of about 172 x 113px.
export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[6.5rem] w-full max-w-[13rem] overflow-hidden rounded-md border bg-muted/40"
    >
      <div className="flex-1 space-y-1.5 p-2">
        <div className="h-1.5 w-10 rounded-full bg-foreground/15" />
        <div className="h-1.5 w-14 rounded-full bg-foreground/10" />
        <div className="h-1.5 w-12 rounded-full bg-foreground/10" />
      </div>
      <div className="absolute inset-0 bg-foreground/10" />
      <div className="relative flex w-[60%] flex-col gap-1 border-s bg-background p-2 text-[0.6875rem] shadow-lg">
        <div className="text-xs font-semibold">Filters</div>
        <div>✓ In stock</div>
        <div className="text-muted-foreground">On sale</div>
        <Button size="sm" tabIndex={-1} className="mt-auto h-6 text-xs">
          Apply
        </Button>
      </div>
    </div>
  )
}
