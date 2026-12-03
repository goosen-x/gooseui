import { Button } from "@/registry/gooseui/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyIcon,
  EmptyMedia,
  EmptyTitle,
} from "@/registry/gooseui/ui/empty"

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center"
      aria-hidden="true"
    >
      <Empty className="flex-none gap-3 p-3 md:p-3">
        <EmptyHeader className="gap-1">
          <EmptyMedia variant="icon" className="mb-1 size-8">
            <EmptyIcon name="folder" className="size-4.5" />
          </EmptyMedia>
          <EmptyTitle className="text-xs">No projects yet</EmptyTitle>
          <EmptyDescription className="text-[10px]">
            Create your first project to get started.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button size="sm" tabIndex={-1} className="h-6 px-2 text-[10px]">
            Create project
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
