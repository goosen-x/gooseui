import { MousePointer2 } from "lucide-react"
import { DemoAvatar } from "@/components/docs/demo-avatar"

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 space-y-2">
      <div className="flex items-center gap-1.5 px-1 text-[.6875rem] leading-4 font-medium">
        <span className="underline underline-offset-2">Alex Morgan</span>
        <MousePointer2 aria-hidden="true" className="size-3 text-primary" />
      </div>
      <div className="flex items-center gap-2 rounded-md border bg-popover p-2 text-popover-foreground shadow-sm">
        <DemoAvatar person="alex-morgan" className="size-7 shrink-0" />
        <div className="min-w-0">
          <p className="text-[.6875rem] leading-4 font-medium">Alex Morgan</p>
          <p className="text-[.625rem] leading-3 text-muted-foreground">
            Product designer
            <br />
            Goose Labs
          </p>
        </div>
      </div>
    </div>
  )
}
