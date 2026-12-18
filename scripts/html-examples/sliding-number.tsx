import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

/** Без React число меняют, обновив разметку (например, с сервера). */
export default function Example() {
  return (
    <div className="text-4xl font-bold">
      <SlidingNumber value={2048} />
    </div>
  )
}
