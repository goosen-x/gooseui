export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <div className="flex h-[110px] w-[190px] overflow-hidden rounded-md border bg-background shadow-sm">
        <div className="flex w-[64px] flex-col gap-1 border-r bg-sidebar p-1.5 text-sidebar-foreground">
          <div className="text-[8px] font-medium text-sidebar-foreground/70">
            Platform
          </div>
          <div className="rounded bg-sidebar-accent px-1 py-0.5 text-[9px] font-medium">
            Home
          </div>
          <div className="px-1 py-0.5 text-[9px]">History</div>
          <div className="px-1 py-0.5 text-[9px]">Settings</div>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-2">
          <div className="h-2 w-12 rounded bg-muted" />
          <div className="h-1.5 w-full rounded bg-muted/60" />
          <div className="h-1.5 w-4/5 rounded bg-muted/60" />
        </div>
      </div>
    </div>
  )
}
