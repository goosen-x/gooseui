import { CornerDownLeft, FileText, Search } from "lucide-react"

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 rounded-lg border bg-popover text-popover-foreground shadow-sm">
      <div className="flex items-center gap-2 rounded-t-lg border-b bg-background px-2 py-1.5 text-xs">
        <Search
          aria-hidden="true"
          className="size-3 shrink-0 text-muted-foreground"
        />
        <span>button</span>
      </div>
      <div className="space-y-0.5 p-1 text-[.6875rem]">
        <div className="flex items-center gap-1.5 rounded-sm bg-accent px-1.5 py-1 font-medium text-accent-foreground">
          <FileText
            aria-hidden="true"
            className="size-3 shrink-0 text-muted-foreground"
          />
          <span>Button</span>
          <CornerDownLeft
            aria-hidden="true"
            className="ml-auto size-2.5 shrink-0 text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-sm px-1.5 py-1">
          <FileText
            aria-hidden="true"
            className="size-3 shrink-0 text-muted-foreground"
          />
          <span>Button Group</span>
        </div>
      </div>
    </div>
  )
}
