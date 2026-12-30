import { Button } from "@/registry/gooseui/ui/button"

export default function CardPreview() {
  return (
    <div className="flex w-full max-w-44 flex-col items-end gap-1.5">
      <Button size="sm" tabIndex={-1} className="h-5.5 px-2 text-[.625rem]">
        Contact us
      </Button>
      <div className="grid w-full gap-1.5 rounded-md border bg-popover p-2 text-popover-foreground shadow-md">
        <p className="text-[.6875rem] leading-3.5 font-semibold">
          Leave a request
        </p>
        <div className="grid grid-cols-2 gap-1.5 text-[.625rem] leading-3 text-muted-foreground">
          <span className="rounded border px-1.5 py-0.5">Name</span>
          <span className="rounded border px-1.5 py-0.5">Phone</span>
        </div>
        <span className="rounded bg-primary py-1 text-center text-[.625rem] leading-3 font-medium text-primary-foreground">
          Send
        </span>
      </div>
    </div>
  )
}
