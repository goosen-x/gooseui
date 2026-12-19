import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/registry/gooseui/ui/breadcrumb"

// The preview area is about 172 and 240px wide: the middle level collapses into an ellipsis
// so the current page stays whole instead of being cut off at the edge.
export default function CardPreview() {
  return (
    <Breadcrumb separator="slash">
      <BreadcrumbList className="gap-1 text-[0.6875rem] sm:gap-1">
        <BreadcrumbItem className="gap-1">
          <BreadcrumbLink href="/docs">Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbItem className="gap-1">
          <BreadcrumbEllipsis className="size-3.5" />
        </BreadcrumbItem>
        <BreadcrumbItem className="gap-1">
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}
