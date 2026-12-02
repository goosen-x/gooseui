import { CircleCheck, TriangleAlert } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"

export default function CardPreview() {
  return (
    <div
      className="flex size-full flex-col justify-center gap-2 p-3"
      aria-hidden="true"
    >
      <Alert role="none" className="px-3 py-2 text-[11px]">
        <CircleCheck />
        <AlertTitle>Changes saved</AlertTitle>
        <AlertDescription className="text-[10px]">
          Your profile is up to date.
        </AlertDescription>
      </Alert>
      <Alert
        role="none"
        variant="destructive"
        className="px-3 py-2 text-[11px]"
      >
        <TriangleAlert />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription className="text-[10px]">
          Check your card details.
        </AlertDescription>
      </Alert>
    </div>
  )
}
