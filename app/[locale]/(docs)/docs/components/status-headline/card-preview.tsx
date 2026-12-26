import { StatusHeadline } from "@/registry/gooseui/ui/status-headline"

const small =
  "gap-2 [&>span]:h-5 [&>span>svg]:size-4.5 [&_h3]:text-sm [&_h3]:leading-5 [&_h3+div]:mt-0 [&_h3+div]:text-[.6875rem] [&_h3+div]:leading-4"

export default function CardPreview() {
  return (
    <div className="grid w-full max-w-52 gap-3">
      <StatusHeadline
        as="h3"
        tone="success"
        title="All is well"
        description="The last order came five minutes ago."
        className={small}
      />
      <StatusHeadline
        as="h3"
        tone="danger"
        title="The shop is closed"
        description="The server does not answer."
        className={small}
      />
    </div>
  )
}
