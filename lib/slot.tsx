import * as React from "react"

type AnyProps = Record<string, unknown>

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps, ...childProps }
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key]
    const childValue = childProps[key]
    if (/^on[A-Z]/.test(key)) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args: unknown[]) => {
          childValue(...args)
          slotValue(...args)
        }
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue
      }
    } else if (key === "style") {
      merged[key] = { ...(slotValue as object), ...(childValue as object) }
    } else if (key === "className") {
      merged[key] = [slotValue, childValue].filter(Boolean).join(" ")
    }
  }
  return merged
}

// A child passed from a Server Component to a Client Component can arrive as a lazy
// reference. It is not an element until its payload resolves.
function isLazy(
  node: unknown,
): node is { _payload: PromiseLike<React.ReactNode> } {
  if (typeof node !== "object" || node === null || !("_payload" in node))
    return false
  const payload = node._payload
  return (
    "$$typeof" in node &&
    node.$$typeof === Symbol.for("react.lazy") &&
    typeof payload === "object" &&
    payload !== null &&
    "then" in payload
  )
}

/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
export function Slot({
  children,
  ref,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode
  ref?: React.Ref<HTMLElement>
}) {
  const node = isLazy(children)
    ? React.use(children._payload as Promise<React.ReactNode>)
    : children
  if (!React.isValidElement(node)) {
    return React.Children.count(node) > 1 ? React.Children.only(null) : null
  }
  const child = node as React.ReactElement<AnyProps> & {
    props: AnyProps & { ref?: React.Ref<HTMLElement> }
  }
  const childRef = child.props.ref
  const merged = mergeProps(props as AnyProps, child.props)
  // Attach a ref only when someone provided one, so Slot also works in Server Components
  if (ref || childRef) {
    merged.ref = (node: HTMLElement | null) => {
      setRef(ref, node)
      setRef(childRef, node)
    }
  }
  return React.cloneElement(child, merged)
}
