import * as React from "react"
import { cn } from "@/lib/utils"

export type HoverScrollVariant = "glide" | "bounce" | "zoom"

export type HoverScrollScreenshotProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  /** Tall screenshot URL. Ignored when `children` is passed */
  src?: string
  /** Alternative text, also used as the accessible name of the frame */
  alt: string
  /** Tall content to scroll instead of an image, e.g. a live page mockup */
  children?: React.ReactNode
  /** Motion style: even glide, overshoot and settle, or zoom out while scrolling */
  variant?: HoverScrollVariant
  /** Time to scroll from top to bottom, ms */
  duration?: number
  /** How many times faster the way back is */
  returnSpeedup?: number
  /** Draw a browser window around the screenshot */
  browser?: boolean
  /** Address shown in the browser bar (with `browser`) */
  url?: string
  /** Small pill shown until the frame is hovered or focused, e.g. "Hover to scroll" */
  hint?: React.ReactNode
  /** Extra classes for the scrolling viewport */
  viewportClassName?: string
  /** Extra classes for the <img> */
  imageClassName?: string
}

// The viewport is a size container, so 100cqh is its height and 100% in
// translate is the content height: the end offset needs no measuring.
// A transition takes its timing from the state it goes to, so the way in
// uses --hss-in and the way back --hss-out.
const ROOT = "[data-gooseui-hss]"
// :focus (not :focus-visible) so a tap on touch screens starts the scroll too
const active = (rule: string, root = ROOT) =>
  `${root}:focus ${rule}\n@media (hover:hover){${root}:hover ${rule}}`

const CSS = `
${ROOT}{--hss-easing:cubic-bezier(.45,0,.15,1);--hss-easing-out:cubic-bezier(.3,0,.1,1)}
${ROOT} [data-hss-viewport]{container-type:size}
${ROOT} [data-hss-track]{transform-origin:top;transition:translate var(--hss-out) var(--hss-easing-out),scale var(--hss-out) var(--hss-easing-out)}
${active("[data-hss-track]{translate:0 calc(100cqh - 100%);transition:translate var(--hss-in) var(--hss-easing),scale var(--hss-in) var(--hss-easing)}")}
${ROOT}[data-variant=bounce]{--hss-easing:linear(0,.3 25%,.75 52%,1.03 76%,1.04 84%,1.012 94%,1)}
${ROOT}[data-variant=zoom] [data-hss-track]{scale:1.12}
${active("[data-hss-track]{scale:1}", `${ROOT}[data-variant=zoom]`)}
${ROOT} [data-hss-hint]{transition:opacity .3s,translate .3s}
${active("[data-hss-hint]{opacity:0;translate:0 .5rem}")}
@media (prefers-reduced-motion:reduce){
${ROOT} [data-hss-track]{translate:none!important;scale:none!important;transition:none!important}
}
`

/**
 * A tall screenshot (or any tall content) that scrolls inside its frame on
 * hover or keyboard focus and glides back when the pointer leaves.
 * Pure CSS: no measuring, no JavaScript, respects reduced motion.
 */
export function HoverScrollScreenshot({
  src,
  alt,
  children,
  variant = "glide",
  duration = 6000,
  returnSpeedup = 6,
  browser = false,
  url,
  hint,
  viewportClassName,
  imageClassName,
  className,
  style,
  ...props
}: HoverScrollScreenshotProps) {
  return (
    <div
      tabIndex={0}
      role="img"
      aria-label={alt}
      data-gooseui-hss=""
      data-slot="hover-scroll-screenshot"
      data-variant={variant}
      className={cn(
        "group/hss relative isolate flex aspect-[4/3] w-full cursor-pointer flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm outline-none transition-shadow duration-300",
        "hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
      style={
        {
          "--hss-in": `${duration}ms`,
          "--hss-out": `${duration / Math.max(returnSpeedup, 0.01)}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style>{CSS}</style>

      {browser && (
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center gap-3 border-b border-border bg-muted/60 px-3 py-2"
        >
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
            <span className="size-2.5 rounded-full bg-muted-foreground/30" />
          </div>
          {url && (
            <div className="mx-auto flex h-6 max-w-[60%] min-w-0 flex-1 items-center justify-center truncate rounded-md bg-background px-3 text-xs text-muted-foreground">
              {url}
            </div>
          )}
          <div className="w-[42px]" />
        </div>
      )}

      <div
        data-hss-viewport=""
        className={cn(
          "relative min-h-0 flex-1 overflow-hidden bg-muted",
          viewportClassName,
        )}
      >
        <div data-hss-track="" className="relative">
          {children ??
            (src && (
              <img
                src={src}
                alt=""
                draggable={false}
                className={cn(
                  "pointer-events-none block h-auto w-full select-none",
                  imageClassName,
                )}
              />
            ))}
        </div>

        {hint && (
          <span
            data-hss-hint=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full border border-border bg-background/85 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur"
          >
            {hint}
          </span>
        )}
      </div>
    </div>
  )
}
