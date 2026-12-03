import { Button } from "@/registry/gooseui/ui/button"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <div className="w-[190px] rounded-lg border bg-background p-3 shadow-lg">
        <div className="text-[11px] font-semibold">Are you sure?</div>
        <div className="mt-1 text-[9px] text-muted-foreground">
          This action cannot be undone. The account will be deleted.
        </div>
        <div className="mt-3 flex justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            tabIndex={-1}
            className="h-6 px-2 text-[10px]"
          >
            Cancel
          </Button>
          <Button size="sm" tabIndex={-1} className="h-6 px-2 text-[10px]">
            Continue
          </Button>
        </div>
      </div>
    </div>
  )
}
