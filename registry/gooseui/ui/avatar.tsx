import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Avatar with an image and a fallback. Server component, no JavaScript.
 *
 * The image is painted as a background layer on top of the fallback: while it
 * loads, and when it fails, it paints nothing, so the fallback underneath stays
 * visible without onLoad/onError handlers.
 */

export type AvatarProps = React.ComponentProps<"span"> & {
  /** Hover effect: a ring around the avatar and a slight zoom of the image */
  hoverEffect?: boolean
}

function Avatar({
  className,
  children,
  hoverEffect = true,
  ...props
}: AvatarProps) {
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
      data-hover={hoverEffect || undefined}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 select-none overflow-hidden rounded-full",
        "transition-shadow duration-200 data-hover:hover:ring-2 data-hover:hover:ring-ring/60 data-hover:hover:ring-offset-2 data-hover:hover:ring-offset-background",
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
        "transition-transform duration-300 ease-out motion-safe:group-data-hover/avatar:group-hover/avatar:scale-110 motion-reduce:transition-none",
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
        "transition-colors duration-200 group-data-hover/avatar:group-hover/avatar:bg-accent group-data-hover/avatar:group-hover/avatar:text-accent-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { Avatar, AvatarImage, AvatarFallback }
