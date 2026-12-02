import { Progress } from "@/registry/gooseui/ui/progress"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col justify-center gap-3 px-8"
      aria-hidden="true"
    >
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>Uploading</span>
        <span>66%</span>
      </div>
      <Progress value={66} />
      <Progress value={30} className="h-1" />
      <Progress />
    </div>
  )
}
