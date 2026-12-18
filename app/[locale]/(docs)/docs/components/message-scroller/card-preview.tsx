import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerViewport,
} from "@/registry/gooseui/ui/message-scroller"

export default function CardPreview() {
  return (
    <MessageScroller className="w-full max-w-48">
      <MessageScrollerViewport
        aria-label="Message preview"
        className="h-auto bg-card"
      >
        <MessageScrollerContent className="gap-2 p-2 text-[.6875rem] leading-4">
          <p className="self-start rounded-lg bg-muted px-2 py-1.5">
            Ready to launch?
          </p>
          <p className="self-end rounded-lg bg-primary px-2 py-1.5 text-primary-foreground">
            Ready to ship.
          </p>
        </MessageScrollerContent>
      </MessageScrollerViewport>
    </MessageScroller>
  )
}
