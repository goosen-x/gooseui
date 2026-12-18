import { useLocale } from "next-intl"
import { Skeleton, SkeletonGroup } from "@/registry/gooseui/ui/skeleton"

export default function Loading() {
  const locale = useLocale()

  return (
    <SkeletonGroup
      label={locale === "ru" ? "Загружаем страницу…" : "Loading page…"}
      variant="pulse"
      className="space-y-8"
    >
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-8 w-52 max-w-full" />
        <div className="space-y-2">
          <Skeleton shape="text" className="w-11/12" />
          <Skeleton shape="text" className="w-2/3" />
        </div>
      </div>
      <div aria-hidden="true" className="space-y-4">
        <div className="border-b pb-3">
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="h-52 rounded-lg bg-muted/60 sm:h-64" />
      </div>
    </SkeletonGroup>
  )
}
