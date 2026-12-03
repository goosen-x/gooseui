import { FileText, ShieldCheck } from "lucide-react"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/registry/gooseui/ui/item"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col justify-center gap-2 p-3"
      aria-hidden="true"
    >
      <Item variant="outline" size="sm" className="gap-2 px-2.5 py-2">
        <ItemMedia
          variant="icon"
          className="size-6 [&_svg:not([class*='size-'])]:size-3"
        >
          <ShieldCheck />
        </ItemMedia>
        <ItemContent className="gap-0.5">
          <ItemTitle className="text-[11px]">Two-factor</ItemTitle>
          <ItemDescription className="text-[10px]">
            Code from an app
          </ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="muted" size="sm" className="gap-2 px-2.5 py-2">
        <ItemMedia
          variant="icon"
          className="size-6 [&_svg:not([class*='size-'])]:size-3"
        >
          <FileText />
        </ItemMedia>
        <ItemContent className="gap-0.5">
          <ItemTitle className="text-[11px]">Report.pdf</ItemTitle>
          <ItemDescription className="text-[10px]">2.4 MB</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  )
}
