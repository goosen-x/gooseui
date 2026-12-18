import { Separator } from "@/registry/gooseui/ui/separator"

export default function Example() {
  return (
    <div className="max-w-sm space-y-3">
      <p className="text-sm">Account</p>
      <Separator />
      <p className="text-sm">Billing</p>
    </div>
  )
}
