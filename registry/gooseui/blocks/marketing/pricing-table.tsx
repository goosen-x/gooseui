import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import { Card } from "@/registry/gooseui/ui/card"
import { OptionPicker } from "@/registry/gooseui/ui/option-picker"
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

export type PricingBilling = "monthly" | "yearly"

export type PricingFeature =
  | string
  | {
      label: React.ReactNode
      included: boolean
      /** Small muted line under the label */
      hint?: React.ReactNode
    }

export type PricingPlan = {
  id: string
  name: React.ReactNode
  description?: React.ReactNode
  /** `monthly` is the price of one month; `yearly` is the total for one year (shown per month). */
  price: { monthly: number; yearly: number }
  /** ISO 4217 code, e.g. "USD" */
  currency: string
  features: PricingFeature[]
  cta: {
    label: React.ReactNode
    /**
     * Link target. Pass `{ monthly, yearly }` to send each period to its own
     * checkout: CSS shows the link of the selected period. Without `href` the
     * CTA is a submit button with `name="plan"` and `value={id}`, so inside a
     * `<form>` you receive both the plan and the billing period.
     */
    href?: string | { monthly: string; yearly: string }
  }
  /** Accent border, tint and filled CTA */
  highlighted?: boolean
  /** Label on top of the card, e.g. "Most popular" */
  badge?: React.ReactNode
}

export type PricingTableLabels = {
  /** Accessible name of the switch */
  billingPeriod: string
  monthly: React.ReactNode
  yearly: React.ReactNode
  perMonth: React.ReactNode
  billedMonthly: React.ReactNode
  /** `{total}` is replaced with the yearly total */
  billedYearly: string
  free: React.ReactNode
  /** Screen reader prefix of an included feature */
  included: string
  /** Screen reader prefix of a missing feature */
  notIncluded: string
  /** Screen reader text before the crossed out monthly price */
  was: string
}

export type PricingTableProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue"
> & {
  plans: PricingPlan[]
  /** Period checked on first render */
  defaultBilling?: PricingBilling
  /**
   * Fixed period: no switch is rendered and only these prices are shown.
   * Use it when the period comes from the URL or your own control.
   */
  billing?: PricingBilling
  /** Name of the billing radio group, e.g. "billing" when the table sits in a form. Generated when omitted */
  name?: string
  /** Pill next to "Yearly" in the switch, e.g. "Save 20%". Hidden when empty */
  yearlyDiscountLabel?: React.ReactNode
  /** Any CSS color for the highlighted plan. Default: the theme primary */
  accentColor?: string
  /** Text color on the accent where `contrast-color()` is missing. Default: primary-foreground, or white with a custom accent */
  accentForeground?: string
  /** Locale for number formatting. Default "en-US" */
  locale?: string
  labels?: Partial<PricingTableLabels>
}

const defaultLabels: PricingTableLabels = {
  billingPeriod: "Billing period",
  monthly: "Monthly",
  yearly: "Yearly",
  perMonth: "/ month",
  billedMonthly: "Billed monthly",
  billedYearly: "{total} billed yearly",
  free: "Free forever",
  included: "Included:",
  notIncluded: "Not included:",
  was: "was",
}

// Billing: two radio inputs. :has() on the root reads the checked one and
// hides the elements of the other period, so the switch needs no JavaScript
// and works in Server Components. Only the selected period is announced.
// Without :has() the switch is hidden and the default period is shown.
// Layout: one column by default; from 44rem of container width every card spans
// four rows of the parent grid via subgrid, so titles, prices, CTAs and feature
// lists line up across cards. Without subgrid the cards are flex columns.
const css = `
[data-slot="pricing-table"] {
  container: pricing-table / inline-size;
  --pricing-year-track: 0fr;
  --pricing-month-track: 1fr;
  --pricing-year: 0;
  --pricing-month: 1;
  --pricing-accent: var(--primary);
  --pricing-accent-fg: var(--primary-foreground);
}

[data-slot="pricing-table-switch"] .op-track {
  --radius: 9999rem;
  --control-height: 2.5rem;
  --discount-gap: .375rem;
}
[data-slot="pricing-table-switch"] .op-pill {
  border: .0625rem solid color-mix(in oklch, var(--foreground) 15%, transparent);
}
[data-slot="pricing-table-switch"] label {
  font-weight: 500;
  gap: var(--discount-gap);
}
[data-slot="pricing-table-switch"] label:has(> [data-slot="pricing-discount"]) {
  justify-content: flex-end;
  padding: var(--discount-gap);
  padding-inline-start: 1rem;
}
[data-slot="pricing-discount"] {
  --discount-color: var(--success, var(--pricing-accent));
  align-self: stretch;
  background: var(--discount-color);
  color: var(--background);
}
@supports (color: oklch(from currentColor l c h)) {
  [data-slot="pricing-discount"] {
    background: oklch(from var(--discount-color) .81 .17 h);
    color: oklch(from var(--discount-color) .22 .04 h);
  }
}
@container pricing-table (width < 16rem) {
  [data-slot="pricing-table-switch"] label { font-size: .75rem; }
  [data-slot="pricing-table-switch"] label:has(> [data-slot="pricing-discount"]) {
    padding-inline-start: .5rem;
  }
  [data-slot="pricing-discount"] { padding-inline: .25rem; }
}
[data-slot="pricing-table-switch"] label > span:empty { display: none; }

[data-slot="pricing-table"]:has(> [data-slot="pricing-table-switch"] input[value="yearly"]:checked),
[data-slot="pricing-table"][data-billing="yearly"] {
  --pricing-year-track: 1fr;
  --pricing-month-track: 0fr;
  --pricing-year: 1;
  --pricing-month: 0;
}
[data-slot="pricing-table"]:has(> [data-slot="pricing-table-switch"] input[value="yearly"]:checked) [data-billing-only="monthly"],
[data-slot="pricing-table"]:has(> [data-slot="pricing-table-switch"] input[value="monthly"]:checked) [data-billing-only="yearly"],
[data-slot="pricing-table"][data-billing="yearly"] [data-billing-only="monthly"],
[data-slot="pricing-table"][data-billing="monthly"] [data-billing-only="yearly"] {
  visibility: hidden;
}

@supports not selector(:has(*)) {
  [data-slot="pricing-table-switch"] { display: none; }
  [data-default-billing="yearly"] {
    --pricing-year-track: 1fr;
    --pricing-month-track: 0fr;
    --pricing-year: 1;
    --pricing-month: 0;
  }
  [data-default-billing="yearly"] [data-billing-only="monthly"],
  [data-default-billing="monthly"] [data-billing-only="yearly"] {
    visibility: hidden;
  }
}

/* Stack both periods in one cell to reserve space for wrapped labels. */
[data-slot="pricing-card"] :is([data-billing-only], [data-slot="pricing-card-amount"]) {
  grid-area: 1 / 1;
}
/* Keep each reel mounted so reversing the switch mid-transition is smooth. */
[data-slot="pricing-card-amount"] .gooseui-sn-col {
  transform: translateY(calc((var(--d) * var(--pricing-month) + var(--year-digit) * var(--pricing-year)) * -10%));
}
[data-slot="pricing-card-amount"] .gooseui-sn-col > span { letter-spacing: normal; }
[data-slot="pricing-card-amount"] :has(> .gooseui-sn-col) { width: .56em; }
[data-price-extra] {
  display: inline-grid;
  opacity: 0;
  transition: grid-template-columns 250ms ease-out, opacity 180ms;
}
[data-price-extra="yearly"] { grid-template-columns: var(--pricing-year-track); opacity: var(--pricing-year); }
[data-price-extra="monthly"] { grid-template-columns: var(--pricing-month-track); opacity: var(--pricing-month); }
@media (prefers-reduced-motion: reduce) {
  [data-price-extra] { transition: none; }
}

[data-slot="pricing-table-grid"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
}
[data-slot="pricing-card"] {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
@container pricing-table (min-width: 44rem) {
  [data-slot="pricing-table-grid"] {
    grid-template-columns: repeat(var(--pricing-cols), minmax(0, 1fr));
    align-items: stretch;
  }
}
@supports (grid-template-rows: subgrid) {
  @container pricing-table (min-width: 44rem) {
    [data-slot="pricing-table-grid"] { row-gap: 0; }
    [data-slot="pricing-card"] {
      display: grid;
      grid-row: span 4;
      grid-template-rows: subgrid;
      row-gap: 1.25rem;
    }
  }
}
@supports not (container-type: inline-size) {
  @media (min-width: 48rem) {
    [data-slot="pricing-table-grid"] {
      grid-template-columns: repeat(var(--pricing-cols), minmax(0, 1fr));
    }
  }
}

[data-slot="pricing-card"][data-highlighted] {
  border-color: var(--pricing-accent);
  background: color-mix(in oklch, var(--pricing-accent) 6%, var(--card));
  box-shadow: 0 10px 30px -12px color-mix(in oklch, var(--pricing-accent) 45%, transparent);
}
[data-slot="pricing-card-badge"],
[data-slot="pricing-card"][data-highlighted] [data-slot="pricing-card-cta"] {
  border-color: transparent;
  background: var(--pricing-accent);
  color: var(--pricing-accent-fg);
}
@supports (color: contrast-color(red)) {
  [data-slot="pricing-card-badge"],
  [data-slot="pricing-card"][data-highlighted] [data-slot="pricing-card-cta"] {
    color: contrast-color(var(--pricing-accent));
  }
}
[data-slot="pricing-card"][data-highlighted] [data-slot="pricing-card-cta"]:hover {
  background: color-mix(in oklch, var(--pricing-accent) 88%, var(--foreground));
}
[data-slot="pricing-card"][data-highlighted] [data-slot="pricing-card-cta"]:focus-visible {
  box-shadow: 0 0 0 3px color-mix(in oklch, var(--pricing-accent) 45%, transparent);
}
[data-slot="pricing-card"] [data-feature-icon="included"] {
  color: var(--pricing-accent);
  background: color-mix(in oklch, var(--pricing-accent) 14%, transparent);
}
[data-slot="pricing-save"] {
  color: color-mix(in oklch, var(--pricing-accent) 80%, var(--foreground));
  background: color-mix(in oklch, var(--pricing-accent) 12%, transparent);
}
`

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "size-3",
} as const

function CheckIcon() {
  return (
    <svg {...svg}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg {...svg}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function moneyFormatter(amount: number, currency: string, locale: string) {
  const whole = Number.isInteger(amount)
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })
}

function formatMoney(amount: number, currency: string, locale: string) {
  return moneyFormatter(amount, currency, locale).format(amount)
}

// Align the two amounts at the decimal point, including grouped thousands.
// Currency symbols, spacing and non-Latin numerals follow Intl unchanged.
function priceParts(amount: number, currency: string, locale: string) {
  const parts = moneyFormatter(amount, currency, locale).formatToParts(amount)
  const whole = parts
    .filter((p) => p.type === "integer" || p.type === "group")
    .map((p) => p.value)
    .join("")
  const text = parts.map((p) => p.value).join("")
  const start = text.indexOf(whole)
  return {
    prefix: text.slice(0, start),
    whole,
    suffix: text.slice(start + whole.length),
  }
}

function PriceDigits({
  monthly,
  yearly,
  currency,
  locale,
}: {
  monthly: number
  yearly: number
  currency: string
  locale: string
}) {
  const month = priceParts(monthly, currency, locale)
  const year = priceParts(yearly, currency, locale)
  const length = Math.max(month.whole.length, year.whole.length)

  function change(a: string, b: string) {
    if (a === b) return a
    return (
      <>
        {a && (
          <span data-price-extra="monthly">
            <span className="overflow-hidden">{a}</span>
          </span>
        )}
        {b && (
          <span data-price-extra="yearly">
            <span className="overflow-hidden">{b}</span>
          </span>
        )}
      </>
    )
  }

  return (
    <span
      aria-hidden="true"
      data-slot="pricing-card-amount"
      className="pointer-events-none inline-flex items-center self-start whitespace-pre text-4xl font-semibold tracking-tight tabular-nums"
    >
      {change(month.prefix, year.prefix)}
      {Array.from({ length }, (_, i) => {
        const place = length - i
        const a = month.whole.at(-place) ?? ""
        const b = year.whole.at(-place) ?? ""
        if (!/\d/.test(a) || !/\d/.test(b)) {
          return <React.Fragment key={place}>{change(a, b)}</React.Fragment>
        }
        return (
          <span
            key={place}
            className="inline-flex"
            style={{ "--year-digit": Number(b) } as React.CSSProperties}
          >
            <SlidingNumber value={Number(a)} className="font-semibold" />
          </span>
        )
      })}
      {change(month.suffix, year.suffix)}
    </span>
  )
}

function perMonth(plan: PricingPlan, billing: PricingBilling) {
  const raw = billing === "yearly" ? plan.price.yearly / 12 : plan.price.monthly
  return Math.round(raw * 100) / 100
}

function savingPercent(plan: PricingPlan) {
  const full = plan.price.monthly * 12
  if (full <= 0) return 0
  return Math.round((1 - plan.price.yearly / full) * 100)
}

const ctaClass =
  "h-auto min-h-9 w-full min-w-0 max-w-full whitespace-normal py-2 text-center leading-snug text-balance"

function PricingFeatureItem({
  feature,
  labels,
}: {
  feature: PricingFeature
  labels: PricingTableLabels
}) {
  const item =
    typeof feature === "string"
      ? { label: feature, included: true, hint: undefined }
      : feature
  return (
    <li
      data-slot="pricing-feature"
      data-included={item.included ? "" : undefined}
      className="flex gap-2.5 text-sm"
    >
      <span
        data-feature-icon={item.included ? "included" : "excluded"}
        className={cn(
          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
          !item.included && "bg-muted text-muted-foreground",
        )}
      >
        {item.included ? <CheckIcon /> : <XIcon />}
      </span>
      <span className="min-w-0">
        <span className="sr-only">
          {item.included ? labels.included : labels.notIncluded}{" "}
        </span>
        <span className={cn(!item.included && "text-muted-foreground")}>
          {item.label}
        </span>
        {item.hint ? (
          <span className="block text-xs text-muted-foreground">
            {item.hint}
          </span>
        ) : null}
      </span>
    </li>
  )
}

function PricingCard({
  plan,
  locale,
  labels,
}: {
  plan: PricingPlan
  locale: string
  labels: PricingTableLabels
}) {
  const headingId = React.useId()
  const monthly = perMonth(plan, "monthly")
  const yearly = perMonth(plan, "yearly")
  const saving = savingPercent(plan)
  const yearlyTotal = formatMoney(plan.price.yearly, plan.currency, locale)
  const free = plan.price.monthly === 0 && plan.price.yearly === 0
  const href = plan.cta.href

  const variant = plan.highlighted ? "default" : "outline"

  const cta =
    typeof href === "string" ? (
      <Button
        asChild
        variant={variant}
        data-slot="pricing-card-cta"
        className={ctaClass}
      >
        <a href={href}>{plan.cta.label}</a>
      </Button>
    ) : href ? (
      <>
        <Button
          asChild
          variant={variant}
          data-slot="pricing-card-cta"
          data-billing-only="monthly"
          className={ctaClass}
        >
          <a href={href.monthly}>{plan.cta.label}</a>
        </Button>
        <Button
          asChild
          variant={variant}
          data-slot="pricing-card-cta"
          data-billing-only="yearly"
          className={ctaClass}
        >
          <a href={href.yearly}>{plan.cta.label}</a>
        </Button>
      </>
    ) : (
      <Button
        type="submit"
        name="plan"
        value={plan.id}
        variant={variant}
        data-slot="pricing-card-cta"
        className={ctaClass}
      >
        {plan.cta.label}
      </Button>
    )

  return (
    <Card
      role="article"
      data-slot="pricing-card"
      data-highlighted={plan.highlighted ? "" : undefined}
      aria-labelledby={headingId}
      className="relative min-w-0 gap-5 p-6 shadow-xs"
    >
      {plan.badge ? (
        <Badge
          data-slot="pricing-card-badge"
          className="absolute -top-3 left-6 px-2.5 font-semibold shadow-sm"
        >
          {plan.badge}
        </Badge>
      ) : null}

      <header data-slot="pricing-card-header" className="space-y-1.5">
        <h3 id={headingId} className="text-lg font-semibold leading-tight">
          {plan.name}
        </h3>
        {plan.description ? (
          <p className="text-sm text-muted-foreground">{plan.description}</p>
        ) : null}
      </header>

      <div data-slot="pricing-card-price" className="space-y-1">
        <div className="grid">
          {(["monthly", "yearly"] as const).map((period) => (
            <div
              key={period}
              data-billing-only={period}
              className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
            >
              <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
                <span
                  data-billing-price={period}
                  className="text-4xl font-semibold tracking-tight tabular-nums opacity-0"
                >
                  {formatMoney(
                    period === "monthly" ? monthly : yearly,
                    plan.currency,
                    locale,
                  )}
                </span>
                {!free && (
                  <span className="text-sm text-muted-foreground">
                    {labels.perMonth}
                  </span>
                )}
              </span>
              {period === "yearly" && !free && saving > 0 && (
                <s className="text-sm text-muted-foreground tabular-nums">
                  <span className="sr-only">{labels.was} </span>
                  {formatMoney(monthly, plan.currency, locale)}
                </s>
              )}
            </div>
          ))}
          <PriceDigits
            monthly={monthly}
            yearly={yearly}
            currency={plan.currency}
            locale={locale}
          />
        </div>
        <p className="grid text-xs text-muted-foreground">
          {free ? (
            labels.free
          ) : (
            <>
              <span data-billing-only="monthly">{labels.billedMonthly}</span>
              <span data-billing-only="yearly">
                {labels.billedYearly.replace("{total}", yearlyTotal)}
                {saving > 0 ? (
                  <Badge
                    data-slot="pricing-save"
                    size="sm"
                    className="ml-1.5 border-transparent"
                  >
                    −{saving}%
                  </Badge>
                ) : null}
              </span>
            </>
          )}
        </p>
      </div>

      <div data-slot="pricing-card-action" className="grid min-w-0">
        {cta}
      </div>

      <ul data-slot="pricing-card-features" className="space-y-2.5">
        {plan.features.map((feature, index) => (
          <PricingFeatureItem key={index} feature={feature} labels={labels} />
        ))}
      </ul>
    </Card>
  )
}

function billingOption(
  value: PricingBilling,
  label: React.ReactNode,
  discount?: React.ReactNode,
) {
  const badge = discount ? (
    <Badge
      data-slot="pricing-discount"
      variant="outline"
      size="sm"
      className="order-last border-transparent font-semibold leading-4"
    >
      {discount}
    </Badge>
  ) : null
  return typeof label === "string"
    ? { value, label, icon: badge }
    : {
        value,
        label: "",
        icon: (
          <>
            {label}
            {badge}
          </>
        ),
      }
}

/**
 * Plan cards with a monthly/yearly switch built on radio inputs: CSS swaps the
 * prices, so the whole table is a Server Component with no JavaScript. Card
 * rows (title, price, CTA, features) line up across columns through subgrid;
 * cards stack in narrow containers.
 */
function PricingTable({
  plans,
  defaultBilling = "monthly",
  billing,
  name,
  yearlyDiscountLabel,
  accentColor,
  accentForeground,
  locale = "en-US",
  labels: labelsProp,
  className,
  style,
  ...props
}: PricingTableProps) {
  const generatedName = React.useId()
  const groupName = name ?? `pricing-billing-${generatedName}`
  const labels = { ...defaultLabels, ...labelsProp }
  const initial = billing ?? defaultBilling

  return (
    <div
      data-slot="pricing-table"
      data-default-billing={initial}
      data-billing={billing}
      className={cn("flex flex-col items-center gap-8", className)}
      style={
        {
          "--pricing-cols": Math.max(plans.length, 1),
          ...(accentColor ? { "--pricing-accent": accentColor } : null),
          ...(accentColor || accentForeground
            ? { "--pricing-accent-fg": accentForeground ?? "white" }
            : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style
        {...(process.env.NODE_ENV === "development"
          ? {}
          : { href: "gooseui-pricing-table", precedence: "default" })}
      >
        {css}
      </style>
      {billing ? null : (
        <OptionPicker
          data-slot="pricing-table-switch"
          aria-label={labels.billingPeriod}
          name={groupName}
          defaultValue={initial}
          className="w-fit max-w-full rounded-full border"
          options={[
            billingOption("monthly", labels.monthly),
            billingOption("yearly", labels.yearly, yearlyDiscountLabel),
          ]}
        />
      )}
      <div data-slot="pricing-table-grid" className="w-full">
        {plans.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            locale={locale}
            labels={labels}
          />
        ))}
      </div>
    </div>
  )
}

export { PricingTable }
