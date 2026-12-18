import { CornerBadge } from "@/registry/gooseui/ui/corner-badge"

export default function CardPreview() {
  return (
    <div className="relative w-full max-w-48 rounded-2xl bg-muted px-2.5 pb-2.5">
      <CornerBadge
        variant="photo"
        corner="tl"
        size={56}
        gap={4}
        notch={10}
        src="/demo/corner-badge/teacher-2.webp"
        alt=""
      />
      <div className="min-h-16 space-y-1.5 pl-15 pt-3">
        <div className="h-2 w-full max-w-16 rounded-full bg-muted-foreground/40" />
        <div className="h-1.5 w-3/4 max-w-12 rounded-full bg-muted-foreground/25" />
      </div>
      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-background/60" />
        <div className="h-1.5 w-4/5 rounded-full bg-background/60" />
      </div>
    </div>
  )
}
