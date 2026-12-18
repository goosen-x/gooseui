import { CircleCheck } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/registry/gooseui/ui/alert"

export default function Example() {
  return (
    <Alert>
      <CircleCheck />
      <AlertTitle>Changes saved</AlertTitle>
      <AlertDescription>Your profile is up to date.</AlertDescription>
    </Alert>
  )
}
