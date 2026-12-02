export default function CardPreview() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative h-28 w-14 rounded-[14px] border-[3px] border-muted-foreground/50 bg-foreground/85 p-0.5 shadow-md">
        <div className="size-full overflow-hidden rounded-[9px] bg-linear-to-b from-primary/70 to-primary/20" />
        <div className="absolute top-2 left-1/2 h-1.5 w-4 -translate-x-1/2 rounded-full bg-foreground" />
        <div className="absolute inset-0.5 rounded-[9px] bg-linear-to-br from-background/30 via-transparent to-transparent" />
      </div>
    </div>
  )
}
