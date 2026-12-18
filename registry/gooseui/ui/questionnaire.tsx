"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { Progress } from "@/registry/gooseui/ui/progress"
import { Radio } from "@/registry/gooseui/ui/radio"
import { Textarea } from "@/registry/gooseui/ui/textarea"

export type QuestionnaireAnswer = { choices: string[]; text: string }
export type QuestionnaireAnswers = Record<string, QuestionnaireAnswer>
export interface QuestionnaireItem {
  name: string
  prompt: React.ReactNode
  description?: React.ReactNode
  required?: boolean
  multiple?: boolean
  choices?: readonly {
    value: string
    label: React.ReactNode
    description?: React.ReactNode
  }[]
  /** Adds a text answer, independently of any selected choices. */
  freeform?: boolean
}
export interface QuestionnaireProps
  extends Omit<React.ComponentProps<"form">, "onSubmit" | "onChange"> {
  items: readonly QuestionnaireItem[]
  answers?: QuestionnaireAnswers
  defaultAnswers?: QuestionnaireAnswers
  onAnswersChange?: (answers: QuestionnaireAnswers) => void
  onSubmit: (answers: QuestionnaireAnswers) => void | Promise<void>
  labels?: Partial<{
    back: string
    next: string
    skip: string
    submit: string
    pending: string
    required: string
    text: string
    validation: string
    error: string
    progress: string
  }>
}
const defaults = {
  back: "Back",
  next: "Next",
  skip: "Skip",
  submit: "Submit",
  pending: "Submitting…",
  required: "Required",
  text: "Your answer",
  validation: "Please answer this question.",
  error: "Could not submit. Please try again.",
  progress: "Question",
}
const empty: QuestionnaireAnswer = { choices: [], text: "" }

const stepStyles = `
@keyframes gooseui-questionnaire-enter {
  from { opacity: 0; transform: translateY(var(--questionnaire-step-offset)); }
  to { opacity: 1; transform: translateY(0); }
}
@media (prefers-reduced-motion: no-preference) {
  [data-slot="questionnaire-step"][data-direction] {
    --questionnaire-step-offset: .375rem;
    animation: gooseui-questionnaire-enter 180ms ease-out both;
  }
  [data-slot="questionnaire-step"][data-direction="backward"] {
    --questionnaire-step-offset: -.375rem;
  }
}
`

/** Stable, unique item names and unique choice values are required. */
export function Questionnaire({
  items,
  answers: controlled,
  defaultAnswers = {},
  onAnswersChange,
  onSubmit,
  labels,
  className,
  ref,
  ...props
}: QuestionnaireProps) {
  const text = { ...defaults, ...labels }
  const [local, setLocal] = React.useState(defaultAnswers)
  const answers = controlled ?? local
  const [step, setStep] = React.useState<{
    index: number
    direction?: "forward" | "backward"
  }>({ index: 0 })
  const index = Math.min(step.index, Math.max(items.length - 1, 0))
  const item = items[index]
  const [pending, setPending] = React.useState(false)
  const busy = React.useRef(false)
  const [error, setError] = React.useState<React.ReactNode>(null)
  const [invalid, setInvalid] = React.useState(false)
  const [focusRequest, requestFocus] = React.useState(0)
  const form = React.useRef<HTMLFormElement>(null)
  React.useImperativeHandle(ref, () => form.current as HTMLFormElement)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const errorRef = React.useRef<HTMLParagraphElement>(null)
  const id = React.useId()
  const answer = item ? (answers[item.name] ?? empty) : empty
  const selected = item?.multiple
    ? answer.choices
    : answer.choices
        .filter((value) =>
          item?.choices?.some((choice) => choice.value === value),
        )
        .slice(0, 1)
  React.useEffect(() => {
    if (!focusRequest) return
    if (invalid)
      form.current
        ?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
          "input, textarea",
        )
        ?.focus()
    else heading.current?.focus()
  }, [focusRequest])

  const update = (next: QuestionnaireAnswers) => {
    if (controlled === undefined) setLocal(next)
    onAnswersChange?.(next)
    setError(null)
    setInvalid(false)
  }
  // Rebuild submitted data from the current schema; stale/unknown choices never count as answers.
  const normalize = (question: QuestionnaireItem): QuestionnaireAnswer => {
    const current = answers[question.name] ?? empty
    const allowed = new Set(question.choices?.map((choice) => choice.value))
    const choices = [
      ...new Set(current.choices.filter((value) => allowed.has(value))),
    ].slice(0, question.multiple ? undefined : 1)
    return { choices, text: question.freeform ? current.text.trim() : "" }
  }
  const missing = (question: QuestionnaireItem) => {
    const value = normalize(question)
    return question.required && value.choices.length === 0 && !value.text
  }
  const changeStep = (next: number) => {
    setStep({
      index: next,
      direction:
        next === index ? step.direction : next > index ? "forward" : "backward",
    })
  }
  const move = (next: number) => {
    changeStep(next)
    setError(null)
    setInvalid(false)
    requestFocus((value) => value + 1)
  }
  const validate = (target: number) => {
    changeStep(target)
    setInvalid(true)
    setError(text.validation)
    requestFocus((value) => value + 1)
  }
  const submit = async (
    event: React.SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => {
    event.preventDefault()
    if (!item || busy.current) return
    if (index < items.length - 1) {
      if (missing(item)) validate(index)
      else move(index + 1)
      return
    }
    const firstInvalid = items.findIndex((question) => missing(question))
    if (firstInvalid >= 0) {
      validate(firstInvalid)
      return
    }
    const complete: QuestionnaireAnswers = Object.fromEntries(
      items.flatMap((question) => {
        const value = normalize(question)
        return value.choices.length || value.text
          ? [[question.name, value]]
          : []
      }),
    )
    busy.current = true
    setPending(true)
    setError(null)
    setInvalid(false)
    try {
      await onSubmit(complete)
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message ? cause.message : text.error,
      )
      // Focus the failure after React has committed the alert; answers stay intact.
      requestAnimationFrame(() => errorRef.current?.focus())
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  if (!item) return null
  return (
    <form
      {...props}
      ref={form}
      onSubmit={submit}
      noValidate
      aria-busy={pending}
      data-slot="questionnaire"
      className={cn(
        "w-full min-w-0 space-y-6 rounded-xl border bg-card p-5 text-card-foreground shadow-xs sm:p-6",
        className,
      )}
    >
      <style href="gooseui-questionnaire" precedence="default">
        {stepStyles}
      </style>
      <div className="space-y-3">
        <p
          className="text-xs font-medium text-muted-foreground"
          aria-live="polite"
        >
          {text.progress} {index + 1} <span aria-hidden="true">/</span>{" "}
          {items.length}
        </p>
        <Progress
          className="h-1 bg-muted"
          value={index + 1}
          max={items.length}
          aria-label={text.progress}
          indicatorClassName="motion-reduce:transition-none"
        />
      </div>
      <div
        key={item.name}
        data-slot="questionnaire-step"
        data-direction={step.direction}
        className="space-y-6"
      >
        <h3
          ref={heading}
          id={`${id}-prompt`}
          tabIndex={-1}
          className="text-xl font-semibold tracking-tight outline-none"
        >
          {item.prompt}
          {item.required && (
            <span className="mt-1 block text-xs font-normal tracking-normal text-muted-foreground">
              {text.required}
            </span>
          )}
        </h3>
        {item.description && (
          <div
            id={`${id}-description`}
            className="text-sm text-muted-foreground"
          >
            {item.description}
          </div>
        )}
        <fieldset
          disabled={pending}
          aria-labelledby={`${id}-prompt`}
          aria-describedby={
            [item.description && `${id}-description`, error && `${id}-error`]
              .filter(Boolean)
              .join(" ") || undefined
          }
          aria-invalid={invalid || undefined}
          className="min-w-0 space-y-3"
        >
          {item.choices?.map((choice, choiceIndex) => {
            const Control = item.multiple ? Checkbox : Radio
            return (
              <div
                key={choice.value}
                className="flex items-start gap-3 rounded-lg border bg-background p-4 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none"
              >
                <Control
                  name={item.name}
                  value={choice.value}
                  checked={selected.includes(choice.value)}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? `${id}-error` : undefined}
                  onChange={(event) =>
                    update({
                      ...answers,
                      [item.name]: {
                        ...answer,
                        choices: item.multiple
                          ? event.target.checked
                            ? [...answer.choices, choice.value]
                            : answer.choices.filter(
                                (value) => value !== choice.value,
                              )
                          : [choice.value],
                      },
                    })
                  }
                  className="mt-0.5 shrink-0 [--checkbox-size:1rem]"
                  id={`${id}-choice-${choiceIndex}`}
                />
                <label
                  htmlFor={`${id}-choice-${choiceIndex}`}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <span className="block text-sm font-medium">
                    {choice.label}
                  </span>
                  {choice.description && (
                    <span className="block text-sm text-muted-foreground">
                      {choice.description}
                    </span>
                  )}
                </label>
              </div>
            )
          })}
          {item.freeform && (
            <div className="space-y-2">
              <label
                htmlFor={`${id}-text`}
                className="cursor-pointer text-sm font-medium"
              >
                {text.text}
              </label>
              <Textarea
                id={`${id}-text`}
                name={`${item.name}-text`}
                value={answer.text}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? `${id}-error` : undefined}
                onChange={(event) =>
                  update({
                    ...answers,
                    [item.name]: { ...answer, text: event.target.value },
                  })
                }
                className="min-h-28 resize-y bg-background text-sm motion-reduce:transition-none"
              />
            </div>
          )}
        </fieldset>
        {error && (
          <p
            ref={errorRef}
            tabIndex={-1}
            id={`${id}-error`}
            role="alert"
            className="text-sm text-destructive outline-none"
          >
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t pt-5">
        <Button
          type="button"
          disabled={pending || index === 0}
          onClick={() => move(index - 1)}
          variant="outline"
        >
          {text.back}
        </Button>
        {!item.required && index < items.length - 1 && (
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              const next = { ...answers }
              delete next[item.name]
              update(next)
              move(index + 1)
            }}
            variant="ghost"
          >
            {text.skip}
          </Button>
        )}
        <Button type="submit" disabled={pending} className="ms-auto">
          {pending
            ? text.pending
            : index === items.length - 1
              ? text.submit
              : text.next}
        </Button>
      </div>
    </form>
  )
}
