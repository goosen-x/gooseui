import { Check } from "lucide-react"
import { Marker, MarkerContent, MarkerIcon } from "@/registry/gooseui/ui/marker"

export default function CardPreview() {
  return (
    <div
      aria-hidden="true"
      className="flex size-full flex-col justify-center gap-4 p-4"
    >
      <Marker variant="separator">
        <MarkerContent>Unread messages</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerIcon>
          <Check />
        </MarkerIcon>
        <MarkerContent>Connection restored</MarkerContent>
      </Marker>
    </div>
  )
}
