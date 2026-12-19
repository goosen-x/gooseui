import type * as React from "react"
import { useId } from "react"
import styles from "./animated-icon.module.css"

/**
 * Animated line icons without JavaScript.
 *
 * The trick is the one from the GooseUI Checkbox: a stroke is drawn through
 * stroke-dasharray / stroke-dashoffset, and one continuous path holds both
 * shapes. In the rest state the visible dash covers shape A, in the active
 * state it covers shape B, and a CSS transition slides the dash along the path,
 * so the line flows from one shape into the other.
 *
 * Paths: Lucide, https://lucide.dev, ISC License, Copyright (c) for portions
 * of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT), all
 * other copyright (c) for Lucide are held by Lucide Contributors 2022.
 * Motion ideas: lucide-animated by pqoqubbw, https://github.com/pqoqubbw/icons,
 * MIT License, Copyright (c) pqoqubbw.
 *
 * Some icons play a short keyframe animation instead of a two-state morph
 * (download, circle-check, heart, brush-cleaning and the empty-state set:
 * search, inbox, file, wifi-off, bell; folder morphs and loops too). With
 * loop={true} that animation repeats for as
 * long as the icon is active; loop together with active={true} plays it all
 * the time.
 *
 * The icon is active when:
 * - an ancestor with [data-icon-trigger] is hovered or has focus inside
 *   ([data-icon-trigger="state"] opts out of hover);
 * - an ancestor with [data-icon-trigger] is in an "on" state: a checked input
 *   inside it, aria-pressed / aria-expanded="true", data-state="on|open|checked",
 *   or it is the summary of an open <details>;
 * - the icon itself has active={true}.
 */

type WindowProps = Omit<React.ComponentProps<"path">, "d"> & {
  d: string
  /** Rest window: [length, start] along the path */
  a: [number, number?]
  /** Active window: [length, start] along the path */
  b: [number, number?]
  /** Stagger in ms */
  delay?: number
}

/** A path whose visible dash moves from window a (rest) to window b (active) */
function W({ d, a, b, delay, className, style, ...props }: WindowProps) {
  return (
    <path
      d={d}
      className={[styles.windowPath, className].filter(Boolean).join(" ")}
      style={
        {
          "--al": a[0],
          "--ao": a[1] ?? 0,
          "--bl": b[0],
          "--bo": b[1] ?? 0,
          ...(delay ? { "--gi-delay": `${delay}ms` } : null),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

/** Cuts a gap around a slash drawn over an icon, like lucide *-off icons */
function SlashMask({ id }: { id: string }) {
  return (
    <mask
      id={id}
      maskUnits="userSpaceOnUse"
      x="-2"
      y="-2"
      width="28"
      height="28"
    >
      <rect x="-2" y="-2" width="28" height="28" fill="white" />
      <W
        d="M2 2l20 20"
        a={[0]}
        b={[28.3]}
        className={styles.enter}
        stroke="black"
        strokeWidth={6}
      />
    </mask>
  )
}

const SUN_RAYS = [
  "M12 4V2",
  "M17.66 6.34l1.41-1.41",
  "M20 12h2",
  "M17.66 17.66l1.41 1.41",
  "M12 20v2",
  "M6.34 17.66l-1.41 1.41",
  "M4 12H2",
  "M6.34 6.34L4.93 4.93",
]

const ICONS = {
  "menu-x": () => (
    <>
      <path
        className={[styles.transform, styles.menuTop].join(" ")}
        d="M4 6h16"
      />
      <path
        className={[styles.transform, styles.menuMid].join(" ")}
        d="M4 12h16"
      />
      <path
        className={[styles.transform, styles.menuBottom].join(" ")}
        d="M4 18h16"
      />
    </>
  ),
  "plus-check": () => (
    <>
      <W d="M12 5V19" a={[14]} b={[0, 7]} className={styles.exit} />
      <W d="M19 12H4L9 17L20 6" a={[14]} b={[22.7, 15]} />
    </>
  ),
  "play-pause": () => (
    <>
      <W d="M6 4L20 12L6 20L6 4H10V20H6V4" a={[48.25]} b={[40, 48.25]} />
      <W
        d="M14 4H18V20H14Z"
        a={[0]}
        b={[40]}
        className={styles.enter}
        delay={150}
      />
    </>
  ),
  "sun-moon": (id: string) => (
    <>
      <mask
        id={`${id}-cut`}
        maskUnits="userSpaceOnUse"
        x="-8"
        y="-8"
        width="40"
        height="40"
      >
        <rect x="-8" y="-8" width="40" height="40" fill="white" />
        <circle
          className={styles.sunCut}
          cx="16.5"
          cy="7.5"
          r="6.364"
          fill="black"
          stroke="none"
        />
      </mask>
      <clipPath id={`${id}-disc`}>
        <circle className={styles.sunClip} cx="12" cy="12" r="5" />
      </clipPath>
      <g className={styles.sunBody}>
        <circle
          className={styles.sunDisc}
          cx="12"
          cy="12"
          r="4"
          mask={`url(#${id}-cut)`}
        />
        <g clipPath={`url(#${id}-disc)`}>
          <circle className={styles.sunCut} cx="16.5" cy="7.5" r="6.364" />
        </g>
      </g>
      {SUN_RAYS.map((d, i) => {
        const angle = ((i * 45 - 90) * Math.PI) / 180
        return (
          <path
            key={d}
            d={d}
            className={styles.sunRay}
            pathLength={1}
            style={
              {
                "--gi-i": i,
                "--gi-dx": `${(-12.5 * Math.cos(angle)).toFixed(2)}%`,
                "--gi-dy": `${(-12.5 * Math.sin(angle)).toFixed(2)}%`,
              } as React.CSSProperties
            }
          />
        )
      })}
    </>
  ),
  "eye-off": (id: string) => (
    <>
      <SlashMask id={id} />
      <g mask={`url(#${id})`}>
        <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
        <circle cx="12" cy="12" r="3" />
      </g>
      <W d="M2 2l20 20" a={[0]} b={[28.3]} className={styles.enter} />
    </>
  ),
  "bell-off": (id: string) => (
    <>
      <SlashMask id={id} />
      <g mask={`url(#${id})`}>
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </g>
      <W d="M2 2l20 20" a={[0]} b={[28.3]} className={styles.enter} />
    </>
  ),
  heart: () => (
    <path
      className={[styles.transform, styles.heart].join(" ")}
      d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    />
  ),
  "copy-check": () => (
    <>
      <path
        className={styles.copyBack}
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
      />
      <g className={styles.copyPop}>
        <W
          className={styles.copyFront}
          d="M8 11.5V20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H10a2 2 0 0 0-2 2v1.5l7 7 7-7"
          a={[52.57]}
          b={[15.42, 56.94]}
        />
      </g>
    </>
  ),
  "lock-open": () => (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <W d="M7 11V7a5 5 0 0 1 10 0v4" a={[23.71]} b={[18.71]} />
    </>
  ),
  "search-x": () => (
    <>
      <W d="M21 21L6 6" a={[6.08]} b={[16.98, 4.24]} />
      <W
        d="M16.657 5.343A8 8 0 1 0 5.343 16.657A8 8 0 1 0 16.657 5.343L18 6L6 18"
        a={[50.27]}
        b={[17, 51.77]}
      />
    </>
  ),
  "volume-x": () => (
    <>
      <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
      <W d="M16 9a5 5 0 0 1 0 6L22 9" a={[6.43]} b={[8.6, 6.44]} />
      <W
        d="M19.364 18.364a9 9 0 0 0 0-12.728L16 9L22 15"
        a={[14.13]}
        b={[8.6, 18.9]}
        delay={60}
      />
    </>
  ),
  download: () => (
    <>
      <g className={styles.downloadArrow}>
        <path d="M12 15V3" />
        <path d="m7 10 5 5 5-5" />
      </g>
      <path
        className={styles.downloadTray}
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </>
  ),
  "circle-check": () => (
    <>
      <path
        className={styles.ccCircle}
        d="M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20"
        pathLength={1}
        strokeDasharray="1 2"
      />
      <path
        className={styles.ccCheck}
        d="m9 12 2 2 4-4"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </>
  ),
  "brush-cleaning": () => (
    <>
      <g className={styles.brush}>
        <path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
        <g className={styles.brushHead}>
          <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
          <path d="m16 22-1-4" />
          <path d="m8 22 1-4" />
        </g>
      </g>
      {(
        [
          ["M1.5 19h.01", "-6.25%", "-4.16667%", ""],
          ["M1 15.5h.01", "-4.16667%", "-6.25%", ""],
          ["M22.5 19h.01", "6.25%", "-4.16667%", styles.brushDustRight],
          ["M23 15.5h.01", "4.16667%", "-6.25%", styles.brushDustRight],
        ] as const
      ).map(([d, dx, dy, side]) => (
        <path
          key={d}
          d={d}
          className={[styles.brushDust, side].filter(Boolean).join(" ")}
          style={{ "--gi-dx": dx, "--gi-dy": dy } as React.CSSProperties}
        />
      ))}
    </>
  ),
  "chevron-down": () => (
    <path
      className={[styles.transform, styles.chevron].join(" ")}
      d="m6 9 6 6 6-6"
    />
  ),
  folder: () => (
    <>
      <path d="M4 20a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18" />
      <path
        className={styles.folderClosed}
        d="M18 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4"
        pathLength={1}
      />
      <path
        className={styles.folderStub}
        d="M18 6a2 2 0 0 1 2 2v2"
        pathLength={1}
      />
      <path
        className={styles.folderFront}
        d="M4 20h14.45a2 2 0 0 0 1.95-1.5l1.54-6A2 2 0 0 0 20 10H9.24a2 2 0 0 0-1.74 1.1L6 14"
        pathLength={1}
      />
    </>
  ),
  search: () => (
    <g className={styles.searchLens}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
      <path
        className={styles.searchGlint}
        d="M6.3 9.3A5 5 0 0 1 9.3 6.3"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </g>
  ),
  inbox: (id: string) => (
    <>
      <clipPath id={`${id}-inbox`}>
        <path d="M5.45 5.11 2 12h20l-3.45-6.89V-8H5.45Z" />
      </clipPath>
      <g clipPath={`url(#${id}-inbox)`}>
        <g className={styles.inboxLetter}>
          <rect x="8" y="-2.5" width="8" height="5" rx="1" />
          <path d="m8.5-1.5 3.5 2.2 3.5-2.2" />
        </g>
      </g>
      <g className={styles.inboxBox}>
        <path d="M22 12h-6l-2 3h-4l-2-3H2" />
        <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      </g>
    </>
  ),
  file: () => (
    <>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path
        className={styles.fileLine1}
        d="M8 9h2"
        pathLength={1}
        strokeDasharray="1 1"
      />
      <path
        className={styles.fileLine2}
        d="M8 13h8"
        pathLength={1}
        strokeDasharray="1 1"
      />
      <path
        className={styles.fileLine3}
        d="M8 17h6"
        pathLength={1}
        strokeDasharray="1 1"
      />
    </>
  ),
  "wifi-off": () => (
    <>
      <path d="M12 20h.01" />
      <path className={styles.wifiWave1} d="M8.5 16.43a5 5 0 0 1 7 0" />
      <path className={styles.wifiWave2} d="M5 12.86a10 10 0 0 1 14 0" />
      <path className={styles.wifiWave3} d="M2 8.82a15 15 0 0 1 20 0" />
      <path
        className={styles.wifiSlash}
        d="m2 2 20 20"
        pathLength={1}
        strokeDasharray="1 1"
      />
    </>
  ),
  bell: () => (
    <>
      <path
        className={[styles.transform, styles.bellRing].join(" ")}
        d="M4 2C2.8 3.7 2 5.7 2 8"
      />
      <path
        className={[styles.transform, styles.bellRing].join(" ")}
        d="M22 8c0-2.3-.8-4.3-2-6"
      />
      <path className={styles.bellClapper} d="M10.27 21a2 2 0 0 0 3.46 0" />
      <path
        className={[styles.transform, styles.bellBody].join(" ")}
        d="M3.26 15.33A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.67C19.41 13.96 18 12.5 18 8A6 6 0 0 0 6 8c0 4.5-1.41 5.96-2.74 7.33"
      />
    </>
  ),
} satisfies Record<string, (id: string) => React.ReactNode>

export type AnimatedIconName = keyof typeof ICONS

export const animatedIconNames = Object.keys(ICONS) as AnimatedIconName[]

export type AnimatedIconProps = Omit<React.ComponentProps<"svg">, "name"> & {
  name: AnimatedIconName
  /** Force the state: true = active, false = rest even inside a trigger */
  active?: boolean
  /** Repeat the keyframe animation while the icon is active (no effect on two-state morphs) */
  loop?: boolean
  strokeWidth?: number
}

export function AnimatedIcon({
  name,
  active,
  loop,
  strokeWidth = 2,
  className,
  style,
  ...props
}: AnimatedIconProps) {
  const id = `gi${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      style={{ "--gi-sw": strokeWidth, ...style } as React.CSSProperties}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      data-animated-icon={name}
      data-active={active === undefined ? undefined : String(active)}
      data-loop={loop ? "" : undefined}
      className={[styles.icon, className].filter(Boolean).join(" ")}
      {...props}
    >
      {ICONS[name](id)}
    </svg>
  )
}
