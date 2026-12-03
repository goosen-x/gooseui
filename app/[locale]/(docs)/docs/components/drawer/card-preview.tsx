import { Button } from "@/registry/gooseui/ui/button"

export default function CardPreview() {
  return (
    <div className="relative size-full overflow-hidden" aria-hidden="true">
      <div className="absolute inset-x-6 bottom-0 rounded-t-xl border border-b-0 bg-background px-3 pt-2 pb-3 shadow-lg">
        <div className="mx-auto h-1 w-8 rounded-full bg-muted" />
        <div className="mt-2 text-center text-[11px] font-semibold">
          Move goal
        </div>
        <div className="mt-0.5 text-center text-[9px] text-muted-foreground">
          Set your daily activity goal.
        </div>
        <Button size="sm" tabIndex={-1} className="mt-2 h-6 w-full text-[10px]">
          Submit
        </Button>
      </div>
    </div>
  )
}
