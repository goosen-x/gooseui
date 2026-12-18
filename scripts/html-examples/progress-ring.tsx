import { ProgressRing } from "@/registry/gooseui/ui/progress-ring"

export default function Example() {
  return <ProgressRing value={64} size={120} thickness={10} label="Upload progress" />
}
