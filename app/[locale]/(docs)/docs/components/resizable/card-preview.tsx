export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <div className="flex h-[96px] w-[190px] overflow-hidden rounded-md border bg-background text-[10px]">
        <div className="flex flex-[1] items-center justify-center">One</div>
        <div className="relative flex w-px items-center justify-center bg-border">
          <div className="z-10 flex h-4 w-3 items-center justify-center rounded-xs border bg-border">
            <div className="h-2 w-px bg-muted-foreground" />
          </div>
        </div>
        <div className="flex flex-[1.4] flex-col">
          <div className="flex flex-1 items-center justify-center">Two</div>
          <div className="h-px bg-border" />
          <div className="flex flex-1 items-center justify-center">Three</div>
        </div>
      </div>
    </div>
  )
}
