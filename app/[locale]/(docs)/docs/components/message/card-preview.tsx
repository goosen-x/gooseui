import { DemoAvatar } from "@/components/docs/demo-avatar"
import {
  Message,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/registry/gooseui/ui/message"

export default function CardPreview() {
  return (
    <div aria-hidden="true" className="flex size-full items-center p-4">
      <Message>
        <MessageAvatar>
          <DemoAvatar person="anna-novak" />
        </MessageAvatar>
        <div>
          <MessageHeader>
            <MessageAuthor>Anna</MessageAuthor>
            <span className="text-[0.625rem] text-muted-foreground">10:42</span>
          </MessageHeader>
          <MessageContent className="text-xs">
            The design is ready for review.
          </MessageContent>
          <MessageFooter>Seen by the team</MessageFooter>
        </div>
      </Message>
    </div>
  )
}
