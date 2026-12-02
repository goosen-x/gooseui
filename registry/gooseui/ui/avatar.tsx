import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Avatar with an image and a fallback. Server component, no JavaScript.
 *
 * The image is painted as a background layer on top of the fallback: while it
 * loads, and when it fails, it paints nothing, so the fallback underneath stays
 * visible without onLoad/onError handlers.
 */

export type AvatarProps = React.ComponentProps<"span">

function Avatar({ className, children, ...props }: AvatarProps) {
  // When an image with alt text is present it already names the avatar, so the
  // initials are hidden from screen readers to avoid reading the name twice
  let labelled = false
  React.Children.forEach(children, (child) => {
    if (
      React.isValidElement<AvatarImageProps>(child) &&
      child.type === AvatarImage &&
      child.props.src &&
      child.props.alt
    )
      labelled = true
  })
  return (
    <span
      data-slot="avatar"
      className={cn(
        "relative flex size-8 shrink-0 select-none overflow-hidden rounded-full",
        className,
      )}
      {...props}
    >
      {labelled
        ? React.Children.map(children, (child) =>
            React.isValidElement<AvatarFallbackProps>(child) &&
            child.type === AvatarFallback
              ? React.cloneElement(child, { "aria-hidden": true })
              : child,
          )
        : children}
    </span>
  )
}

export type AvatarImageProps = Omit<
  React.ComponentProps<"span">,
  "children"
> & {
  /** Image URL. Nothing is rendered without it */
  src?: string
  /** Accessible name of the avatar, e.g. the person's name. Empty for a decorative image */
  alt?: string
}

function AvatarImage({
  src,
  alt,
  className,
  style,
  ...props
}: AvatarImageProps) {
  if (!src) return null
  return (
    <span
      data-slot="avatar-image"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        "absolute inset-0 z-10 size-full bg-cover bg-center bg-no-repeat",
        className,
      )}
      style={{
        // JSON.stringify quotes and escapes the URL for the CSS string
        backgroundImage: `url(${JSON.stringify(src)})`,
        ...style,
      }}
      {...props}
    />
  )
}

export type AvatarFallbackProps = React.ComponentProps<"span">

function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <span
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }
