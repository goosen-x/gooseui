export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col items-center justify-center gap-1.5 p-3"
      aria-hidden="true"
    >
      <div className="flex h-7 w-[170px] items-center gap-1 rounded-md border bg-background p-1 shadow-xs">
        <span className="rounded-sm bg-accent px-2 py-0.5 text-[11px] font-medium text-accent-foreground">
          File
        </span>
        <span className="px-2 py-0.5 text-[11px] font-medium">Edit</span>
        <span className="px-2 py-0.5 text-[11px] font-medium">View</span>
      </div>
      <div className="w-[120px] rounded-md border bg-popover p-1 text-popover-foreground shadow-md [margin-right:50px]">
        {[
          ["New", "⌘N"],
          ["Open", "⌘O"],
          ["Save", "⌘S"],
        ].map(([label, key], index) => (
          <div
            key={label}
            className={`flex items-center justify-between rounded-sm px-1.5 py-0.5 text-[10px] ${index === 0 ? "bg-accent text-accent-foreground" : ""}`}
          >
            <span>{label}</span>
            <span className="text-[9px] text-muted-foreground">{key}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
