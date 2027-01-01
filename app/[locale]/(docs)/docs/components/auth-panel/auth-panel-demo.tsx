"use client"

import { MailOpen } from "lucide-react"
import { useLocale } from "next-intl"
import { useId, useState } from "react"
import { AuthPanel } from "@/registry/gooseui/ui/auth-panel"
import { Button } from "@/registry/gooseui/ui/button"
import { Field, FieldError, FieldLabel } from "@/registry/gooseui/ui/field"
import { Form } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"

export function AuthPanelDemo({ embedded = false }: { embedded?: boolean }) {
  const id = useId()
  const ru = useLocale() === "ru"
  const [step, setStep] = useState<"email" | "code" | "done">("email")
  const [email, setEmail] = useState("")
  const [error, setError] = useState(false)
  const reset = () => {
    setStep("email")
    setError(false)
  }
  return (
    <AuthPanel
      embedded={embedded}
      title={
        step === "email"
          ? ru
            ? "Вход и регистрация"
            : "Sign in or register"
          : step === "code"
            ? ru
              ? "Введите код"
              : "Enter your code"
            : ru
              ? "Код подошёл"
              : "Code confirmed"
      }
      heading="h3"
      description={
        step === "code"
          ? ru
            ? "Для примера введите 123456."
            : "Use 123456 in this example."
          : ru
            ? "Демо работает в браузере. Письма не отправляются."
            : "This demo runs locally. No email is sent."
      }
      visual={<MailOpen className="size-32" strokeWidth={1.2} />}
    >
      {step === "done" ? (
        <Button variant="outline" onClick={reset}>
          {ru ? "Начать заново" : "Start over"}
        </Button>
      ) : (
        <Form
          key={step}
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (step === "email") setStep("code")
            else if (new FormData(event.currentTarget).get("code") === "123456")
              setStep("done")
            else setError(true)
          }}
        >
          <Field invalid={error || undefined}>
            <FieldLabel htmlFor={id}>
              {step === "email"
                ? ru
                  ? "Почта"
                  : "Email"
                : ru
                  ? "Код из письма"
                  : "Email code"}
            </FieldLabel>
            {step === "email" ? (
              <Input
                id={id}
                type="email"
                name="email"
                aria-describedby={id + "-error"}
                placeholder="name@example.com"
                value={email}
                required
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
              />
            ) : (
              <Input
                id={id}
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-describedby={id + "-error"}
                maxLength={6}
                required
                aria-invalid={error}
                onChange={() => setError(false)}
              />
            )}
            <FieldError id={id + "-error"}>
              {step === "email"
                ? ru
                  ? "Укажите адрес почты."
                  : "Enter an email address."
                : ru
                  ? "Введите код 123456."
                  : "Enter the code 123456."}
            </FieldError>
          </Field>
          <Button
            className="bg-foreground text-background hover:bg-foreground/90"
            type="submit"
          >
            {step === "email"
              ? ru
                ? "Получить код"
                : "Get code"
              : ru
                ? "Войти"
                : "Sign in"}
          </Button>
          {step === "code" && (
            <Button variant="outline" type="button" onClick={reset}>
              {ru ? "Изменить почту" : "Change email"}
            </Button>
          )}
        </Form>
      )}
    </AuthPanel>
  )
}
