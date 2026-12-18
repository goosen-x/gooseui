import { CircleCheck, TriangleAlert } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"

const alertClassName =
  "px-2 py-1.5 text-[.6875rem] leading-4 has-[>svg]:gap-x-1.5"

export default function CardPreview() {
  return (
    <div className="grid w-full max-w-48 gap-1.5">
      <Alert role="none" className={alertClassName}>
        <CircleCheck />
        <AlertTitle>Changes saved</AlertTitle>
        <AlertDescription className="text-[.625rem] leading-3">
          Profile up to date.
        </AlertDescription>
      </Alert>
      <Alert role="none" variant="destructive" className={alertClassName}>
        <TriangleAlert />
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription className="text-[.625rem] leading-3">
          Check card details.
        </AlertDescription>
      </Alert>
    </div>
  )
}
