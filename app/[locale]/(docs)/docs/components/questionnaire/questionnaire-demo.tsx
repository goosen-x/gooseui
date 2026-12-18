"use client"

import { Check } from "lucide-react"
import { useState } from "react"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import {
  Questionnaire,
  type QuestionnaireAnswers,
} from "@/registry/gooseui/ui/questionnaire"

export function QuestionnaireDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [result, setResult] = useState<QuestionnaireAnswers | null>(null)
  const [fail, setFail] = useState(false)
  const [attempt, setAttempt] = useState(0)
  return (
    <div className="w-full max-w-xl space-y-4">
      <div className="px-1">
        <p className="text-sm font-semibold">
          {ru ? "Расскажите о проекте" : "Tell us about your project"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {ru
            ? "Три коротких вопроса, чтобы начать работу."
            : "Three quick questions to get things started."}
        </p>
      </div>
      {result ? (
        <div
          role="status"
          className="rounded-xl border bg-card p-6 text-center shadow-xs"
        >
          <div className="mx-auto mb-4 flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check aria-hidden="true" className="size-5" />
          </div>
          <p className="font-semibold">
            {ru ? "Спасибо за ответы!" : "Thanks for sharing!"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {ru
              ? "Бриф сохранён. Теперь можно перейти к деталям проекта."
              : "Your brief is saved. You’re ready to talk through the details."}
          </p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              setResult(null)
              setAttempt(attempt + 1)
            }}
          >
            {ru ? "Заполнить ещё раз" : "Start again"}
          </Button>
        </div>
      ) : (
        <Questionnaire
          key={attempt}
          items={[
            {
              name: "role",
              prompt: ru ? "Что вы создаёте?" : "What are you building?",
              description: ru
                ? "Выберите вариант, который ближе к вашей идее."
                : "Choose the option that best describes your idea.",
              required: true,
              choices: [
                {
                  value: "product",
                  label: ru ? "Цифровой продукт" : "Digital product",
                  description: ru
                    ? "Приложение или сервис для вашей аудитории"
                    : "An app or service for your audience",
                },
                {
                  value: "site",
                  label: ru ? "Веб-сайт" : "Website",
                  description: ru
                    ? "Сайт компании, портфолио или магазина"
                    : "A home for your business, portfolio or shop",
                },
              ],
            },
            {
              name: "priorities",
              prompt: ru ? "Что для вас важно?" : "What matters most?",
              description: ru
                ? "Можно выбрать несколько вариантов."
                : "Select all that apply.",
              multiple: true,
              choices: [
                {
                  value: "accessibility",
                  label: ru ? "Доступность" : "Accessibility",
                },
                { value: "speed", label: ru ? "Скорость" : "Speed" },
                { value: "clarity", label: ru ? "Ясность" : "Clarity" },
              ],
            },
            {
              name: "notes",
              prompt: ru
                ? "Что ещё нужно учесть?"
                : "Anything else to consider?",
              description: ru
                ? "Расскажите о сроках, идеях или пожеланиях. Это необязательно."
                : "Share a timeline, an idea or anything we should know. This is optional.",
              freeform: true,
            },
          ]}
          labels={
            ru
              ? {
                  back: "Назад",
                  next: "Далее",
                  skip: "Пропустить",
                  submit: "Отправить",
                  pending: "Отправка…",
                  required: "Обязательный вопрос",
                  text: "Ваш ответ",
                  validation: "Ответьте на этот вопрос.",
                  error: "Не удалось отправить. Попробуйте ещё раз.",
                  progress: "Вопрос",
                }
              : undefined
          }
          onSubmit={async (answers) => {
            await new Promise((resolve) => setTimeout(resolve, 600))
            if (fail)
              throw new Error(
                ru
                  ? "Не удалось отправить. Отключите имитацию ошибки и повторите."
                  : "Submission failed. Turn off simulated failure and retry.",
              )
            setResult(answers)
          }}
        />
      )}
      {!result && (
        <div className="px-1">
          <Checkbox
            size="sm"
            checked={fail}
            onChange={(event) => setFail(event.target.checked)}
            label={
              ru ? "Имитировать ошибку отправки" : "Simulate submission failure"
            }
          />
        </div>
      )}
    </div>
  )
}
