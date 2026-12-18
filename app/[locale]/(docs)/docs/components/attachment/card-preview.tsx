import { FileText } from "lucide-react"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/registry/gooseui/ui/attachment"

export default function CardPreview() {
  return (
    <Attachment
      className="w-full max-w-48 gap-1.5 p-2 [&_[data-slot=attachment-status]]:text-[.625rem]"
      status="uploading"
      progress={65}
      statusText="Uploading: 65%"
    >
      <div className="flex items-center gap-2">
        <AttachmentMedia className="size-7 min-h-0 shrink-0 [&>svg]:size-4">
          <FileText />
        </AttachmentMedia>
        <AttachmentContent className="space-y-0">
          <AttachmentTitle className="text-[.6875rem] leading-4">
            design-spec.pdf
          </AttachmentTitle>
          <AttachmentDescription className="text-[.625rem] leading-3">
            PDF · 2.4 MB
          </AttachmentDescription>
        </AttachmentContent>
      </div>
    </Attachment>
  )
}
