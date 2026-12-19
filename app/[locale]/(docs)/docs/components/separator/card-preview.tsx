import { Separator } from "@/registry/gooseui/ui/separator"

// A bare hairline is almost invisible on an empty card, so the preview shows
// the separator in context: between a heading and text, and between links.
export default function CardPreview() {
  return (
    <div className="w-full max-w-[13rem] rounded-md border bg-background p-3 text-xs">
      <div className="font-medium">GooseUI</div>
      <div className="text-muted-foreground">Open source components</div>
      <Separator className="my-2" />
      <div className="flex h-4 items-center gap-2">
        <span>Blog</span>
        <Separator orientation="vertical" />
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Source</span>
      </div>
    </div>
  )
}
