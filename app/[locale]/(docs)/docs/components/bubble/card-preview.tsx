import {
  Bubble,
  BubbleContent,
  BubbleGroup,
} from "@/registry/gooseui/ui/bubble"

export default function CardPreview() {
  return (
    <div aria-hidden="true" className="flex size-full items-center p-4">
      <BubbleGroup className="w-full gap-3">
        <Bubble variant="secondary" className="px-3 py-2 text-xs">
          <BubbleContent>Ready to review?</BubbleContent>
        </Bubble>
        <Bubble align="end" className="px-3 py-2 text-xs">
          <BubbleContent>Looks good. Ready for development.</BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  )
}
