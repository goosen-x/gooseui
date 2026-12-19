import * as React from "react"
import styles from "./typography.module.css"

type Variant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "p"
  | "lead"
  | "large"
  | "small"
  | "muted"
  | "blockquote"
  | "code"
  | "highlight"
type Affects = "default" | "removePMargin" | "withPMargin"

/* classes: h1 h2 h3 h4 p lead large small muted blockquote code highlight removePMargin withPMargin */
/** Class names of a text style, for elements rendered elsewhere. */
function typographyVariants({
  variant,
  affects,
  className,
}: {
  variant?: Variant | null
  affects?: Affects | null
  className?: string
} = {}) {
  return [
    styles[variant ?? "p"],
    affects && affects !== "default" && styles[affects],
    className,
  ]
    .filter(Boolean)
    .join(" ")
}

type TypographyElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "p"
  | "span"
  | "blockquote"
  | "code"

const variantElementMap: Record<Variant, TypographyElement> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  p: "p",
  lead: "p",
  large: "p",
  small: "p",
  muted: "p",
  blockquote: "blockquote",
  code: "code",
  highlight: "span",
}

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: Variant | null
  affects?: Affects | null
  as?: TypographyElement
}

function Typography({
  className,
  variant,
  affects,
  as,
  children,
  ...props
}: TypographyProps) {
  const Comp = as || variantElementMap[variant || "p"] || "p"
  return React.createElement(
    Comp,
    {
      "data-slot": "typography",
      className: typographyVariants({ variant, affects, className }),
      ...props,
    },
    children,
  )
}

export { Typography, typographyVariants }
