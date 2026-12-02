import { Button } from "@/registry/gooseui/ui/button"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-1.5 p-3"
      aria-hidden="true"
    >
      <Button
        variant="outline"
        size="sm"
        tabIndex={-1}
        className="h-7 text-[11px]"
      >
        Open popover
      </Button>
      <div className="w-[180px] rounded-md border bg-popover p-2.5 text-popover-foreground shadow-md">
        <div className="text-[11px] font-medium leading-none">Dimensions</div>
        <div className="mt-1 text-[9px] text-muted-foreground">
          Set the dimensions for the layer.
        </div>
        {[
          ["Width", "100%"],
          ["Height", "25px"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="mt-1.5 grid grid-cols-3 items-center gap-2"
          >
            <span className="text-[10px]">{label}</span>
            <span className="col-span-2 rounded border bg-background px-1.5 py-0.5 text-[10px]">
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
