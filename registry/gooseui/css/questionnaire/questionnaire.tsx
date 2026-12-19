"use client"

import * as React from "react"
import { Button } from "../gooseui-internal/button"
import styles from "./questionnaire.module.css"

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
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <div className={styles.header}>
        <p className={styles.count} aria-live="polite">
          {text.progress} {index + 1} <span aria-hidden="true">/</span>{" "}
          {items.length}
        </p>
        <progress
          className={styles.progress}
          value={index + 1}
          max={items.length}
          aria-label={text.progress}
        />
      </div>
      <div
        key={item.name}
        data-slot="questionnaire-step"
        data-direction={step.direction}
        className={styles.step}
      >
        <h3
          ref={heading}
          id={`${id}-prompt`}
          tabIndex={-1}
          className={styles.title}
        >
          {item.prompt}
          {item.required && (
            <span className={styles.optional}>{text.required}</span>
          )}
        </h3>
        {item.description && (
          <div id={`${id}-description`} className={styles.description}>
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
          className={styles.fields}
        >
          {item.choices?.map((choice, choiceIndex) => {
            return (
              <div key={choice.value} className={styles.choice}>
                <input
                  type={item.multiple ? "checkbox" : "radio"}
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
                  className={styles.control}
                  id={`${id}-choice-${choiceIndex}`}
                />
                <label
                  htmlFor={`${id}-choice-${choiceIndex}`}
                  className={styles.label}
                >
                  <span className={styles.choiceTitle}>{choice.label}</span>
                  {choice.description && (
                    <span className={styles.choiceDescription}>
                      {choice.description}
                    </span>
                  )}
                </label>
              </div>
            )
          })}
          {item.freeform && (
            <div className={styles.freeform}>
              <label htmlFor={`${id}-text`} className={styles.fieldLabel}>
                {text.text}
              </label>
              <textarea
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
                className={styles.textarea}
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
            className={styles.error}
          >
            {error}
          </p>
        )}
      </div>
      <div className={styles.footer}>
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
        <Button type="submit" disabled={pending} className={styles.submit}>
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
