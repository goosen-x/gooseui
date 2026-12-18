import { DemoAvatar } from "@/components/docs/demo-avatar"
import { Marker, MarkerContent } from "@/registry/gooseui/ui/marker"
import {
  Message,
  MessageAuthor,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@/registry/gooseui/ui/message"

export function MarkerDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  return (
    <div className="w-full max-w-md space-y-5 rounded-xl border bg-background p-4">
      <Marker>
        <MarkerContent>{ru ? "Сегодня" : "Today"}</MarkerContent>
      </Marker>
      <Message>
        <MessageAvatar>
          <DemoAvatar person="alex-morgan" />
        </MessageAvatar>
        <div className="min-w-0 flex-1">
          <MessageHeader>
            <MessageAuthor>{ru ? "Алексей" : "Alex"}</MessageAuthor>
            <time className="text-xs text-muted-foreground">10:30</time>
          </MessageHeader>
          <MessageContent>
            <p>
              {ru
                ? "Посмотри, пожалуйста, обновлённый макет."
                : "Could you review the updated design?"}
            </p>
          </MessageContent>
        </div>
      </Message>
      <Marker
        variant="separator"
        className="text-primary before:bg-primary/20 after:bg-primary/20"
      >
        <MarkerContent>
          {ru ? "Непрочитанные сообщения" : "Unread messages"}
        </MarkerContent>
      </Marker>
      <Message>
        <MessageAvatar>
          <DemoAvatar person="maria" />
        </MessageAvatar>
        <div className="min-w-0 flex-1">
          <MessageHeader>
            <MessageAuthor>{ru ? "Мария" : "Maria"}</MessageAuthor>
            <time className="text-xs text-muted-foreground">10:42</time>
          </MessageHeader>
          <MessageContent>
            <p>
              {ru
                ? "Готово. Поправила отступы и добавила мобильный вариант."
                : "Done. I adjusted the spacing and added the mobile layout."}
            </p>
          </MessageContent>
        </div>
      </Message>
    </div>
  )
}
