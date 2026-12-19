import * as React from "react"

import styles from "./step-wizard.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type StepWizardTransition =
  | "fade-rise"
  | "slide"
  | "scale-blur"
  | "wipe"
  | "stagger"

export type StepWizardLabels = {
  back: string
  next: string
  finish: string
  /** `{current}` and `{total}` are replaced */
  progress: string
  /** Shown when validate or onComplete throws an error without a message */
  error: string
}

export const STEP_WIZARD_LABELS: StepWizardLabels = {
  back: "Back",
  next: "Next",
  finish: "Finish",
  progress: "Step {current} of {total}",
  error: "Something went wrong. Try again.",
}

function ArrowLeftIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={styles.icon}
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx(styles.icon, styles.arrow)}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={cx(styles.icon, styles.spinner)}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

/*
 * Every step is a <details> with a shared name, so the browser keeps exactly
 * one open. The summary of the open step is its title; the summaries of its
 * neighbours turn into the Back and Next buttons. A step with an invalid field
 * hides the next summary and shows a disabled button instead.
 */
/** Steps the module CSS indexes; longer wizards get inline rules for the rest */
const INDEXED_STEPS = 12

/** Sets --sw-step from the open step past the indexed ones */
function extraStepRules(total: number) {
  let css = ""
  for (let k = INDEXED_STEPS + 1; k <= total; k++) {
    css += `[data-slot="step-wizard"]:has(> details:nth-of-type(${k})[open]) { --sw-step: ${k}; }\n`
  }
  return css
}

type StepInternal = {
  name: string
  index: number
  total: number
  open: boolean
  labels: StepWizardLabels
  controls: boolean
}

export type StepWizardProps = Omit<React.ComponentProps<"div">, "children"> & {
  children: React.ReactNode
  /** Transition between steps */
  transition?: StepWizardTransition
  /** Zero-based step shown first */
  defaultStep?: number
  /** Show the progress bar and counter */
  showProgress?: boolean
  /** Render the built-in Back / Next / Finish buttons */
  showControls?: boolean
  labels?: Partial<StepWizardLabels>
  /** Shared name of the step <details>. Generated when omitted */
  name?: string
  /** Error under the current step, e.g. from a server action */
  error?: string | null
  /** Marks the wizard busy: a spinner replaces the Next arrow */
  pending?: boolean
}

function StepWizard({
  children,
  transition = "fade-rise",
  defaultStep = 0,
  showProgress = true,
  showControls = true,
  labels: labelsProp,
  name: nameProp,
  error,
  pending = false,
  className,
  style,
  ...props
}: StepWizardProps) {
  const labels = { ...STEP_WIZARD_LABELS, ...labelsProp }
  const autoName = React.useId()
  const name = nameProp ?? `gooseui-wizard-${autoName}`
  const steps = React.Children.toArray(children).filter(React.isValidElement)
  const total = steps.length
  const open = Math.min(Math.max(Math.trunc(defaultStep), 0), total - 1)

  return (
    <div
      data-slot="step-wizard"
      data-transition={transition}
      data-controls={showControls || undefined}
      aria-busy={pending || undefined}
      className={cx(styles.root, className)}
      style={
        {
          ...style,
          "--sw-total": total,
        } as React.CSSProperties
      }
      {...props}
    >
      {total > INDEXED_STEPS && (
        <style href={`gooseui-step-wizard-${total}`} precedence="default">
          {extraStepRules(total)}
        </style>
      )}

      {showProgress && total > 0 && (
        <div aria-hidden="true" className={styles.progress}>
          <div className={styles.track}>
            <div className={styles.fill} />
          </div>
          <span className={styles.counter} />
        </div>
      )}

      {steps.map((step, index) =>
        // Steps are positional: StepWizard hands each one its place in the flow
        React.cloneElement(step as React.ReactElement<StepWizardStepProps>, {
          key: index,
          _wizard: {
            name,
            index,
            total,
            open: index === open,
            labels,
            controls: showControls,
          },
        }),
      )}

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}

export type StepWizardStepProps = Omit<
  React.ComponentProps<"details">,
  "title" | "name" | "open"
> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** Heading element for the step title */
  headingAs?: "h2" | "h3" | "h4"
  /** @internal Set by StepWizard */
  _wizard?: StepInternal
}

function StepWizardStep({
  title,
  description,
  headingAs: Heading = "h2",
  children,
  className,
  _wizard,
  ...props
}: StepWizardStepProps) {
  if (!_wizard) {
    throw new Error("<StepWizardStep> must be a direct child of <StepWizard>")
  }
  const { name, index, total, open, labels, controls } = _wizard
  const isLast = index === total - 1
  const progress = labels.progress
    .replace("{current}", String(index + 1))
    .replace("{total}", String(total))

  return (
    <details
      {...props}
      name={name}
      open={open}
      data-slot="step-wizard-step"
      className={cx(styles.step, className)}
    >
      <summary className={styles.summary}>
        <span className={styles.title}>
          <Heading className={styles.heading}>{title}</Heading>
          <span className={styles.srOnly}>{progress}</span>
        </span>
        <span className={styles.next}>
          {labels.next}
          <ArrowRightIcon />
          <SpinnerIcon />
        </span>
        <span className={styles.back}>
          <ArrowLeftIcon />
          {labels.back}
        </span>
      </summary>
      <fieldset className={styles.body}>
        <div className={styles.content}>
          {description && <p className={styles.description}>{description}</p>}
          {children && <div>{children}</div>}
        </div>
        {controls && !isLast && (
          <button
            type="button"
            disabled
            className={cx(styles.control, styles.blocked)}
          >
            {labels.next}
            <ArrowRightIcon />
          </button>
        )}
        {controls && isLast && (
          <button
            type="submit"
            data-slot="step-wizard-finish"
            className={cx(styles.control, styles.finish)}
          >
            {labels.finish}
            <ArrowRightIcon />
            <SpinnerIcon />
          </button>
        )}
      </fieldset>
    </details>
  )
}

export { StepWizard, StepWizardStep }
