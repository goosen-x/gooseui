import { Button } from "@/registry/gooseui/ui/button"

export default function CardPreview() {
  return (
    <div className="flex w-full max-w-44 flex-col items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        tabIndex={-1}
        className="h-5.5 px-2 text-[.625rem]"
      >
        Open popover
      </Button>
      <div className="grid w-full gap-1 rounded-md border bg-popover p-1.5 text-popover-foreground shadow-md">
        <p className="text-[.6875rem] leading-4 font-medium">Dimensions</p>
        {[
          ["Width", "100%"],
          ["Height", "25px"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-1.5 text-[.625rem] leading-3"
          >
            <span>{label}</span>
            <span className="rounded border bg-background px-1.5 py-0.5">
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
