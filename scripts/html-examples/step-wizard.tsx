import { Input } from "@/registry/gooseui/ui/input"
import { StepWizard, StepWizardStep } from "@/registry/gooseui/ui/step-wizard"
import { Textarea } from "@/registry/gooseui/ui/textarea"

// Без JavaScript: «Готово» отправляет форму на адрес из action
export default function Example() {
  return (
    <form action="/survey" method="post">
      <StepWizard transition="slide">
        <StepWizardStep title="How should we call you?">
          <Input name="name" required minLength={2} />
        </StepWizardStep>
        <StepWizardStep title="Anything else?" description="Optional">
          <Textarea name="note" />
        </StepWizardStep>
      </StepWizard>
    </form>
  )
}
