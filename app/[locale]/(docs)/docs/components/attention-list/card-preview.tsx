import {
  AttentionItem,
  AttentionList,
} from "@/registry/gooseui/ui/attention-list"

const small =
  "gap-2 px-2.5 py-1.5 [&>svg]:mt-0 [&>svg]:size-4 [&>div>div>div]:text-xs [&>div>div>div]:leading-4 [&>div>div>div+div]:text-[.625rem] [&>div>div>div+div]:leading-3.5"

export default function CardPreview() {
  return (
    <AttentionList className="max-w-52">
      <AttentionItem
        tone="danger"
        title="Payments fail"
        description="Four buyers left"
        href="#"
        className={small}
      />
      <AttentionItem
        tone="warning"
        title="Seats run out"
        description="3 of 40 are left"
        href="#"
        className={small}
      />
    </AttentionList>
  )
}
