import type * as React from "react"
import { Button } from "../button/button"
import styles from "./input-group.module.css"

/**
 * Field with a prefix or suffix: icon, text or button. Server component, no
 * JavaScript. The group draws the border and the focus ring (:focus-within),
 * the inner input has none. Order in the DOM is the order on screen.
 *
 *   <InputGroup>
 *     <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
 *     <InputGroupInput placeholder="example.com" />
 *     <InputGroupAddon><InputGroupButton>Copy</InputGroupButton></InputGroupAddon>
 *   </InputGroup>
 */

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="group"
      data-slot="input-group"
      className={cx(styles.group, className)}
      {...props}
    />
  )
}

function InputGroupAddon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group-addon"
      className={cx(styles.addon, className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cx(styles.text, className)}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input-group-control"
      className={cx(styles.input, className)}
      {...props}
    />
  )
}

function InputGroupButton({
  className,
  variant = "ghost",
  size = "sm",
  type = "button",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      data-slot="input-group-button"
      className={cx(styles.button, className)}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupInput,
  InputGroupButton,
}
