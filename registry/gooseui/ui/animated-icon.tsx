import type * as React from "react"
import { useId } from "react"
import { cn } from "@/lib/utils"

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

const TRIGGER = `[data-icon-trigger]`
const HOVER = `${TRIGGER}:not([data-icon-trigger="state"]):is(:hover, :focus-visible, :focus-within)`
const STATE = `${TRIGGER}:is(:has(input:checked), [aria-pressed="true"], [aria-expanded="true"], [data-state="on"], [data-state="open"], [data-state="checked"])`
const DETAILS = `details[open] > summary${TRIGGER}`
const ICON = `[data-animated-icon]`
const ON = `:is(:is(${HOVER}, ${STATE}, ${DETAILS}) ${ICON}:not([data-active="false"]), ${ICON}[data-active="true"])`

const STYLES = `
${ICON} {
  --gi-duration: 600ms;
  --gi-ease: cubic-bezier(0.65, 0, 0.35, 1);
  --gi-fade: 160ms;
  --gi-iter: 1;
}
${ICON}[data-loop] {
  --gi-iter: infinite;
}
${ICON} :where(.gi-t) {
  transform-box: fill-box;
  transform-origin: center;
}

/* A dash window: shows [--ao, --ao + --al] at rest and [--bo, --bo + --bl] when active */
${ICON} .gi-w {
  stroke-dasharray: var(--al) 999;
  stroke-dashoffset: calc(var(--ao, 0) * -1);
  transition:
    stroke-dasharray var(--gi-duration) var(--gi-ease) var(--gi-delay, 0s),
    stroke-dashoffset var(--gi-duration) var(--gi-ease) var(--gi-delay, 0s),
    opacity var(--gi-fade) linear var(--gi-delay, 0s);
}
${ON} .gi-w {
  stroke-dasharray: var(--bl) 999;
  stroke-dashoffset: calc(var(--bo, 0) * -1);
}
/* Parts that exist only in the active state: fade in at the start, out at the end of the way back */
${ICON} .gi-in {
  opacity: 0;
  transition-delay: var(--gi-delay, 0s), var(--gi-delay, 0s), calc(var(--gi-delay, 0s) + var(--gi-duration) - var(--gi-fade));
}
${ON} .gi-in {
  opacity: 1;
  transition-delay: var(--gi-delay, 0s);
}
/* Parts that exist only at rest: fade out at the end of the way in */
${ON} .gi-out {
  opacity: 0;
  transition-delay: var(--gi-delay, 0s), var(--gi-delay, 0s), calc(var(--gi-delay, 0s) + var(--gi-duration) - var(--gi-fade));
}

/*
 * menu → x: the middle bar shrinks to the centre and fades, the outer bars
 * slide to the centre, then turn into the cross (lucide x: 6,6 → 18,18, so a
 * bar is stretched to 16.97). Back: they turn first, then slide apart.
 */
${ICON} :is(.gi-menu-top, .gi-menu-bottom) {
  transition:
    translate 200ms var(--gi-ease) 220ms,
    rotate 220ms var(--gi-ease),
    scale 220ms var(--gi-ease);
}
${ON} :is(.gi-menu-top, .gi-menu-bottom) {
  scale: 1.0607 1;
  transition:
    translate 200ms var(--gi-ease),
    rotate 220ms var(--gi-ease) 200ms,
    scale 220ms var(--gi-ease) 200ms;
}
${ON} .gi-menu-top {
  translate: 0 6px;
  rotate: 45deg;
}
${ON} .gi-menu-bottom {
  translate: 0 -6px;
  rotate: -45deg;
}
${ICON} .gi-menu-mid {
  transition:
    scale 200ms var(--gi-ease) 220ms,
    opacity 80ms linear 220ms;
}
${ON} .gi-menu-mid {
  scale: 0 1;
  opacity: 0;
  transition:
    scale 200ms var(--gi-ease),
    opacity 80ms linear 120ms;
}

/*
 * sun → moon. The rays slide into the disc one after another and shrink, the
 * disc grows to the moon size while turning, and a mask circle slides in from
 * the top right and cuts out the crescent. Its stroked edge is clipped to the
 * disc, so the end pose is the lucide moon (r 9, cut centre 16.5,7.5).
 * Back: the mask slides out, the disc shrinks, the rays come out in turn.
 */
${ICON} .gi-sun-ray {
  stroke-dasharray: 1 2;
  transition:
    stroke-dashoffset 260ms var(--gi-ease) calc(var(--gi-i) * 30ms + 260ms),
    translate 260ms var(--gi-ease) calc(var(--gi-i) * 30ms + 260ms),
    opacity 0s linear calc(var(--gi-i) * 30ms + 260ms);
}
${ON} .gi-sun-ray {
  stroke-dashoffset: 1;
  translate: var(--gi-dx) var(--gi-dy);
  opacity: 0;
  transition:
    stroke-dashoffset 240ms var(--gi-ease) calc(var(--gi-i) * 30ms),
    translate 240ms var(--gi-ease) calc(var(--gi-i) * 30ms),
    opacity 0s linear calc(var(--gi-i) * 30ms + 240ms);
}
${ICON} .gi-sun-body {
  transform-box: view-box;
  transform-origin: 12px 12px;
  rotate: -60deg;
  transition: rotate 420ms var(--gi-ease) 60ms;
}
${ON} .gi-sun-body {
  rotate: 0deg;
  transition-delay: 160ms;
}
${ICON} .gi-sun-disc {
  r: 4px;
  transition: r 360ms var(--gi-ease) 120ms;
}
${ICON} .gi-sun-clip {
  r: 5px;
  transition: r 360ms var(--gi-ease) 120ms;
}
${ON} .gi-sun-disc {
  r: 9px;
  transition-delay: 160ms;
}
${ON} .gi-sun-clip {
  r: 10px;
  transition-delay: 160ms;
}
${ICON} .gi-sun-cut {
  translate: 8px -8px;
  transition: translate 340ms var(--gi-ease);
}
${ON} .gi-sun-cut {
  translate: 0 0;
  transition: translate 420ms var(--gi-ease) 220ms;
}

/*
 * brush-cleaning: the brush sweeps left and right around the top of the
 * handle, the head lags behind like soft bristles, and dust specks fly off
 * to the side of each sweep and fade.
 */
${ICON} .gi-brush {
  transform-box: view-box;
  transform-origin: 12px 2px;
}
${ICON} .gi-brush-head {
  transform-box: fill-box;
  transform-origin: 50% 0;
}
${ICON} .gi-brush-dust {
  opacity: 0;
}
${ON} .gi-brush {
  animation: gi-brush 2.2s var(--gi-iter);
}
${ON} .gi-brush-head {
  animation: gi-brush-head 2.2s var(--gi-iter);
}
${ON} .gi-brush-dust {
  animation: gi-brush-dust-l 2.2s ease-out var(--gi-iter);
}
${ON} .gi-brush-dust-r {
  animation-name: gi-brush-dust-r;
}
@keyframes gi-brush {
  0% { rotate: 0deg; animation-timing-function: cubic-bezier(0.3, 0, 0.4, 1); }
  14% { rotate: -12deg; animation-timing-function: cubic-bezier(0.6, 0, 0.4, 1); }
  36% { rotate: 10deg; animation-timing-function: cubic-bezier(0.6, 0, 0.4, 1); }
  54% { rotate: -5deg; animation-timing-function: cubic-bezier(0.6, 0, 0.4, 1); }
  66%, 100% { rotate: 0deg; }
}
@keyframes gi-brush-head {
  0% { transform: skewX(0); animation-timing-function: ease-in-out; }
  8% { transform: skewX(-6deg); animation-timing-function: ease-in-out; }
  26% { transform: skewX(8deg); animation-timing-function: ease-in-out; }
  46% { transform: skewX(-5deg); animation-timing-function: ease-in-out; }
  62% { transform: skewX(2deg); animation-timing-function: ease-in-out; }
  74%, 100% { transform: skewX(0); }
}
@keyframes gi-brush-dust-l {
  0%, 24% { opacity: 0; translate: 0 0; }
  30% { opacity: 1; translate: 0 0; }
  48%, 100% { opacity: 0; translate: var(--gi-dx) var(--gi-dy); }
}
@keyframes gi-brush-dust-r {
  0%, 44% { opacity: 0; translate: 0 0; }
  50% { opacity: 1; translate: 0 0; }
  68%, 100% { opacity: 0; translate: var(--gi-dx) var(--gi-dy); }
}

/* chevron: turns over */
${ICON} .gi-chevron {
  transition: transform var(--gi-duration) var(--gi-ease);
}
${ON} .gi-chevron {
  transform: rotate(180deg);
}

/*
 * copy-check, finished like the GooseUI Checkbox: the back sheet slides onto
 * the front one and merges with it, then the outline of the front sheet flows
 * into the Checkbox tick (same path and dash window, scaled to the 14 px
 * sheet, 500 ms ease-out), and the tick pops to the centre at 1.5x, about
 * the size of the lucide check, with the stroke width compensated.
 * Back: the tick shrinks and flows back into the sheet, then the back sheet
 * slides out.
 */
${ICON} .gi-copy-back {
  transition:
    transform 320ms var(--gi-ease) 520ms,
    opacity 0s linear 520ms;
}
${ON} .gi-copy-back {
  transform: translate(6px, 6px);
  opacity: 0;
  transition:
    transform 320ms var(--gi-ease),
    opacity 0s linear 320ms;
}
${ICON} .gi-copy-front {
  --gi-duration: 500ms;
  --gi-ease: ease-out;
  --gi-delay: 120ms;
}
${ON} .gi-copy-front {
  --gi-delay: 280ms;
}
${ICON} .gi-copy-pop {
  transform-box: view-box;
  transform-origin: 16.55px 15px;
  transition: transform 220ms cubic-bezier(0.4, 0, 0.2, 1);
}
${ON} .gi-copy-pop {
  transform: translate(-4.55px, -3.5px) scale(1.5);
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 620ms;
}
/* the stroke keeps its width while the tick is scaled up */
${ICON} .gi-copy-front {
  stroke-width: var(--gi-sw, 2);
  transition-property: stroke-dasharray, stroke-dashoffset, opacity, stroke-width;
  transition-duration: var(--gi-duration), var(--gi-duration), var(--gi-fade), 220ms;
  transition-delay: var(--gi-delay), var(--gi-delay), var(--gi-delay), 0s;
}
${ON} .gi-copy-front {
  stroke-width: calc(var(--gi-sw, 2) / 1.5);
  transition-duration: var(--gi-duration), var(--gi-duration), var(--gi-fade), 420ms;
  transition-delay: var(--gi-delay), var(--gi-delay), var(--gi-delay), 620ms;
}

/* heart: fills and beats once */
${ICON} .gi-heart {
  fill: currentColor;
  fill-opacity: 0;
  transition: fill-opacity 300ms ease-out;
}
${ON} .gi-heart {
  fill-opacity: 1;
  animation: gi-heart-beat 450ms cubic-bezier(0.34, 1.56, 0.64, 1) var(--gi-iter);
}
@keyframes gi-heart-beat {
  0% { transform: scale(1); }
  35% { transform: scale(0.82); }
  70% { transform: scale(1.12); }
  100% { transform: scale(1); }
}

/* download: the arrow drops into the tray, the tray is redrawn, the arrow comes back from above */
${ON} .gi-download-arrow {
  animation: gi-download-arrow 900ms var(--gi-iter) both;
}
${ON} .gi-download-tray {
  animation: gi-download-tray 900ms var(--gi-iter) both;
}
@keyframes gi-download-arrow {
  0% { transform: translateY(0); opacity: 1; animation-timing-function: cubic-bezier(0.5, 0, 0.75, 0); }
  35% { transform: translateY(6px); opacity: 0; }
  36% { transform: translateY(-7px); opacity: 0; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  80%, 100% { transform: translateY(0); opacity: 1; }
}
@keyframes gi-download-tray {
  0%, 30% { stroke-dashoffset: 0; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  30.01% { stroke-dashoffset: 0; }
  45% { stroke-dashoffset: -1; }
  45.01% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  100% { stroke-dashoffset: 0; }
}

/* circle-check: the circle is drawn again, then the tick */
${ON} .gi-cc-circle {
  animation: gi-cc-circle 1100ms var(--gi-iter) both;
}
${ON} .gi-cc-check {
  animation: gi-cc-check 1100ms var(--gi-iter) both;
}
@keyframes gi-cc-circle {
  0% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  64%, 100% { stroke-dashoffset: 0; }
}
@keyframes gi-cc-check {
  0%, 41% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  73%, 100% { stroke-dashoffset: 0; }
}

/*
 * Empty-state icons. Each animation is one cycle with a pause at the end, it
 * starts and ends in the rest pose (plain lucide drawing), so it can repeat
 * with loop and stop at any moment without a jump in the pose.
 */

/*
 * folder → folder-open (lucide). The back and the left side stay. The right
 * side and the bottom of the closed folder retract up into the top-right
 * corner, and the front wall of the open folder is drawn from the bottom-left
 * corner, falling forward over the bottom line. Back: the front wall is
 * erased first, then the closed outline is drawn down again.
 */
${ICON} :is(.gi-folder-closed, .gi-folder-stub, .gi-folder-front) {
  stroke-dasharray: 1 2;
}
${ICON} .gi-folder-closed {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 380ms var(--gi-ease) 200ms;
}
${ICON} :is(.gi-folder-stub, .gi-folder-front) {
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 300ms var(--gi-ease);
}
${ICON} .gi-folder-stub {
  transition-delay: 200ms;
}
${ON} .gi-folder-closed {
  stroke-dashoffset: 1;
  transition: stroke-dashoffset 280ms var(--gi-ease);
}
${ON} .gi-folder-stub {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 280ms var(--gi-ease);
}
${ON} .gi-folder-front {
  stroke-dashoffset: 0;
  transition: stroke-dashoffset 420ms cubic-bezier(0.22, 1, 0.36, 1) 120ms;
}
/* loop: open, hold, close, rest */
${ON}[data-loop] .gi-folder-closed {
  animation: gi-folder-closed 3.4s var(--gi-iter);
}
${ON}[data-loop] .gi-folder-stub {
  animation: gi-folder-stub 3.4s var(--gi-iter);
}
${ON}[data-loop] .gi-folder-front {
  animation: gi-folder-front 3.4s var(--gi-iter);
}
@keyframes gi-folder-closed {
  0%, 6% { stroke-dashoffset: 0; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  14%, 54% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  66%, 100% { stroke-dashoffset: 0; }
}
@keyframes gi-folder-stub {
  0%, 6% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  14%, 54% { stroke-dashoffset: 0; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  62%, 100% { stroke-dashoffset: 1; }
}
@keyframes gi-folder-front {
  0%, 9% { stroke-dashoffset: 1; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  22%, 48% { stroke-dashoffset: 0; animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1); }
  57%, 100% { stroke-dashoffset: 1; }
}

/* search: the magnifier circles around looking for something, then a glint runs over the glass */
${ICON} .gi-search-glint {
  opacity: 0;
}
${ON} .gi-search-lens {
  animation: gi-search-lens 3.6s var(--gi-iter);
}
${ON} .gi-search-glint {
  animation: gi-search-glint 3.6s var(--gi-iter);
}
@keyframes gi-search-lens {
  0%, 6% { transform: rotate(-90deg) translateX(0) rotate(90deg); animation-timing-function: ease-out; }
  14% { transform: rotate(-90deg) translateX(1.6px) rotate(90deg); animation-timing-function: ease-in-out; }
  50% { transform: rotate(270deg) translateX(1.6px) rotate(-270deg); animation-timing-function: ease-in-out; }
  58%, 100% { transform: rotate(270deg) translateX(0) rotate(-270deg); }
}
@keyframes gi-search-glint {
  0%, 58% { stroke-dashoffset: 1; opacity: 0; }
  60% { stroke-dashoffset: 1; opacity: 1; animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); }
  72%, 82% { stroke-dashoffset: 0; opacity: 1; animation-timing-function: linear; }
  92%, 100% { stroke-dashoffset: 0; opacity: 0; }
}

/*
 * inbox (lucide inbox at rest): a letter appears above the box, drops into
 * the opening (clipped at the front edge, so it goes inside), and the box
 * gives a little under it.
 */
${ICON} .gi-inbox-letter {
  opacity: 0;
}
${ON} .gi-inbox-letter {
  animation: gi-inbox-letter 3.4s var(--gi-iter);
}
${ON} .gi-inbox-box {
  animation: gi-inbox-box 3.4s var(--gi-iter);
}
@keyframes gi-inbox-letter {
  0%, 4% { translate: 0 -4px; opacity: 0; animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1); }
  18%, 26% { translate: 0 0; opacity: 1; animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4); }
  36% { translate: 0 10px; opacity: 1; animation-timing-function: linear; }
  42%, 100% { translate: 0 11px; opacity: 0; }
}
@keyframes gi-inbox-box {
  0%, 36% { translate: 0 0; animation-timing-function: ease-out; }
  41% { translate: 0 1.2px; animation-timing-function: ease-in-out; }
  48% { translate: 0 -0.4px; animation-timing-function: ease-in-out; }
  54%, 100% { translate: 0 0; }
}

/* file: the text lines are erased and written again one by one */
${ON} .gi-file-line-1 {
  animation: gi-file-line-1 3.6s var(--gi-iter);
}
${ON} .gi-file-line-2 {
  animation: gi-file-line-2 3.6s var(--gi-iter);
}
${ON} .gi-file-line-3 {
  animation: gi-file-line-3 3.6s var(--gi-iter);
}
@keyframes gi-file-line-1 {
  0% { stroke-dashoffset: 0; opacity: 1; }
  8% { stroke-dashoffset: 0; opacity: 0; }
  9%, 13% { stroke-dashoffset: 1; opacity: 0; }
  14% { stroke-dashoffset: 1; opacity: 1; animation-timing-function: ease-in-out; }
  24%, 100% { stroke-dashoffset: 0; opacity: 1; }
}
@keyframes gi-file-line-2 {
  0% { stroke-dashoffset: 0; opacity: 1; }
  8% { stroke-dashoffset: 0; opacity: 0; }
  9%, 25% { stroke-dashoffset: 1; opacity: 0; }
  26% { stroke-dashoffset: 1; opacity: 1; animation-timing-function: ease-in-out; }
  42%, 100% { stroke-dashoffset: 0; opacity: 1; }
}
@keyframes gi-file-line-3 {
  0% { stroke-dashoffset: 0; opacity: 1; }
  8% { stroke-dashoffset: 0; opacity: 0; }
  9%, 43% { stroke-dashoffset: 1; opacity: 0; }
  44% { stroke-dashoffset: 1; opacity: 1; animation-timing-function: ease-in-out; }
  56%, 100% { stroke-dashoffset: 0; opacity: 1; }
}

/* wifi-off: the slash slides off, the waves light up one by one, flicker, the signal drops and the slash is drawn back */
${ICON} :is(.gi-wifi-wave-1, .gi-wifi-wave-2, .gi-wifi-wave-3) {
  opacity: 0.3;
}
${ON} .gi-wifi-wave-1 {
  animation: gi-wifi-wave-1 3.8s ease-in-out var(--gi-iter);
}
${ON} .gi-wifi-wave-2 {
  animation: gi-wifi-wave-2 3.8s ease-in-out var(--gi-iter);
}
${ON} .gi-wifi-wave-3 {
  animation: gi-wifi-wave-3 3.8s ease-in-out var(--gi-iter);
}
${ON} .gi-wifi-slash {
  animation: gi-wifi-slash 3.8s var(--gi-iter);
}
@keyframes gi-wifi-wave-1 {
  0%, 10% { opacity: 0.3; }
  14%, 40% { opacity: 1; }
  43% { opacity: 0.3; }
  46%, 52% { opacity: 1; }
  58%, 100% { opacity: 0.3; }
}
@keyframes gi-wifi-wave-2 {
  0%, 15% { opacity: 0.3; }
  19%, 40% { opacity: 1; }
  43% { opacity: 0.3; }
  46%, 50% { opacity: 1; }
  55%, 100% { opacity: 0.3; }
}
@keyframes gi-wifi-wave-3 {
  0%, 20% { opacity: 0.3; }
  24%, 40% { opacity: 1; }
  43% { opacity: 0.3; }
  46%, 48% { opacity: 1; }
  52%, 100% { opacity: 0.3; }
}
@keyframes gi-wifi-slash {
  0% { stroke-dashoffset: 0; opacity: 1; animation-timing-function: ease-in; }
  8% { stroke-dashoffset: -1; opacity: 1; }
  8.1% { stroke-dashoffset: -1; opacity: 0; }
  8.2%, 57% { stroke-dashoffset: 1; opacity: 0; }
  58% { stroke-dashoffset: 1; opacity: 1; animation-timing-function: cubic-bezier(0.5, 0, 0.2, 1); }
  70%, 100% { stroke-dashoffset: 0; opacity: 1; }
}

/* bell: the body swings from the top, the clapper lags behind, sound arcs flash at the sides */
${ICON} .gi-bell-body {
  transform-origin: 50% 0;
}
${ICON} .gi-bell-clapper {
  transform-box: view-box;
  transform-origin: 12px 2px;
}
${ICON} .gi-bell-ring {
  opacity: 0;
}
${ON} .gi-bell-body {
  animation: gi-bell-body 3.2s ease-in-out var(--gi-iter);
}
${ON} .gi-bell-clapper {
  animation: gi-bell-clapper 3.2s ease-in-out var(--gi-iter);
}
${ON} .gi-bell-ring {
  animation: gi-bell-ring 3.2s ease-out var(--gi-iter);
}
@keyframes gi-bell-body {
  0% { transform: rotate(0); }
  6% { transform: rotate(11deg); }
  14% { transform: rotate(-9deg); }
  22% { transform: rotate(6deg); }
  30% { transform: rotate(-4deg); }
  37% { transform: rotate(2deg); }
  44%, 100% { transform: rotate(0); }
}
@keyframes gi-bell-clapper {
  0%, 2% { transform: rotate(0); }
  8% { transform: rotate(14deg); }
  16% { transform: rotate(-12deg); }
  24% { transform: rotate(8deg); }
  32% { transform: rotate(-5deg); }
  39% { transform: rotate(2deg); }
  46%, 100% { transform: rotate(0); }
}
@keyframes gi-bell-ring {
  0% { opacity: 0; transform: scale(0.7); }
  7% { opacity: 1; transform: scale(1); }
  30% { opacity: 1; transform: scale(1); }
  40%, 100% { opacity: 0; transform: scale(1.1); }
}

@media (prefers-reduced-motion: reduce) {
  ${ICON}, ${ICON} * {
    transition: none !important;
    animation: none !important;
  }
  /* parts that only show up mid-animation stay hidden */
  ${ICON} :is(.gi-search-glint, .gi-bell-ring) {
    opacity: 0 !important;
  }
}
`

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
      className={cn("gi-w", className)}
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
        className="gi-in"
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
      <path className="gi-t gi-menu-top" d="M4 6h16" />
      <path className="gi-t gi-menu-mid" d="M4 12h16" />
      <path className="gi-t gi-menu-bottom" d="M4 18h16" />
    </>
  ),
  "plus-check": () => (
    <>
      <W d="M12 5V19" a={[14]} b={[0, 7]} className="gi-out" />
      <W d="M19 12H4L9 17L20 6" a={[14]} b={[22.7, 15]} />
    </>
  ),
  "play-pause": () => (
    <>
      <W d="M6 4L20 12L6 20L6 4H10V20H6V4" a={[48.25]} b={[40, 48.25]} />
      <W d="M14 4H18V20H14Z" a={[0]} b={[40]} className="gi-in" delay={150} />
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
          className="gi-sun-cut"
          cx="16.5"
          cy="7.5"
          r="6.364"
          fill="black"
          stroke="none"
        />
      </mask>
      <clipPath id={`${id}-disc`}>
        <circle className="gi-sun-clip" cx="12" cy="12" r="5" />
      </clipPath>
      <g className="gi-sun-body">
        <circle
          className="gi-sun-disc"
          cx="12"
          cy="12"
          r="4"
          mask={`url(#${id}-cut)`}
        />
        <g clipPath={`url(#${id}-disc)`}>
          <circle className="gi-sun-cut" cx="16.5" cy="7.5" r="6.364" />
        </g>
      </g>
      {SUN_RAYS.map((d, i) => {
        const angle = ((i * 45 - 90) * Math.PI) / 180
        return (
          <path
            key={d}
            d={d}
            className="gi-sun-ray"
            pathLength={1}
            style={
              {
                "--gi-i": i,
                "--gi-dx": `${(-3 * Math.cos(angle)).toFixed(2)}px`,
                "--gi-dy": `${(-3 * Math.sin(angle)).toFixed(2)}px`,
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
      <W d="M2 2l20 20" a={[0]} b={[28.3]} className="gi-in" />
    </>
  ),
  "bell-off": (id: string) => (
    <>
      <SlashMask id={id} />
      <g mask={`url(#${id})`}>
        <path d="M10.268 21a2 2 0 0 0 3.464 0" />
        <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
      </g>
      <W d="M2 2l20 20" a={[0]} b={[28.3]} className="gi-in" />
    </>
  ),
  heart: () => (
    <path
      className="gi-t gi-heart"
      d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
    />
  ),
  "copy-check": () => (
    <>
      <path
        className="gi-copy-back"
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
      />
      <g className="gi-copy-pop">
        <W
          className="gi-copy-front"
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
      <g className="gi-download-arrow">
        <path d="M12 15V3" />
        <path d="m7 10 5 5 5-5" />
      </g>
      <path
        className="gi-download-tray"
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </>
  ),
  "circle-check": () => (
    <>
      <path
        className="gi-cc-circle"
        d="M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20"
        pathLength={1}
        strokeDasharray="1 2"
      />
      <path
        className="gi-cc-check"
        d="m9 12 2 2 4-4"
        pathLength={1}
        strokeDasharray="1 2"
      />
    </>
  ),
  "brush-cleaning": () => (
    <>
      <g className="gi-brush">
        <path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
        <g className="gi-brush-head">
          <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
          <path d="m16 22-1-4" />
          <path d="m8 22 1-4" />
        </g>
      </g>
      {(
        [
          ["M1.5 19h.01", "-1.5px", "-1px", ""],
          ["M1 15.5h.01", "-1px", "-1.5px", ""],
          ["M22.5 19h.01", "1.5px", "-1px", " gi-brush-dust-r"],
          ["M23 15.5h.01", "1px", "-1.5px", " gi-brush-dust-r"],
        ] as const
      ).map(([d, dx, dy, side]) => (
        <path
          key={d}
          d={d}
          className={`gi-brush-dust${side}`}
          style={{ "--gi-dx": dx, "--gi-dy": dy } as React.CSSProperties}
        />
      ))}
    </>
  ),
  "chevron-down": () => <path className="gi-t gi-chevron" d="m6 9 6 6 6-6" />,
  folder: () => (
    <>
      <path d="M4 20a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18" />
      <path
        className="gi-folder-closed"
        d="M18 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4"
        pathLength={1}
      />
      <path
        className="gi-folder-stub"
        d="M18 6a2 2 0 0 1 2 2v2"
        pathLength={1}
      />
      <path
        className="gi-folder-front"
        d="M4 20h14.45a2 2 0 0 0 1.95-1.5l1.54-6A2 2 0 0 0 20 10H9.24a2 2 0 0 0-1.74 1.1L6 14"
        pathLength={1}
      />
    </>
  ),
  search: () => (
    <g className="gi-search-lens">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
      <path
        className="gi-search-glint"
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
        <g className="gi-inbox-letter">
          <rect x="8" y="-2.5" width="8" height="5" rx="1" />
          <path d="m8.5-1.5 3.5 2.2 3.5-2.2" />
        </g>
      </g>
      <g className="gi-inbox-box">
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
        className="gi-file-line-1"
        d="M8 9h2"
        pathLength={1}
        strokeDasharray="1 1"
      />
      <path
        className="gi-file-line-2"
        d="M8 13h8"
        pathLength={1}
        strokeDasharray="1 1"
      />
      <path
        className="gi-file-line-3"
        d="M8 17h6"
        pathLength={1}
        strokeDasharray="1 1"
      />
    </>
  ),
  "wifi-off": () => (
    <>
      <path d="M12 20h.01" />
      <path className="gi-wifi-wave-1" d="M8.5 16.43a5 5 0 0 1 7 0" />
      <path className="gi-wifi-wave-2" d="M5 12.86a10 10 0 0 1 14 0" />
      <path className="gi-wifi-wave-3" d="M2 8.82a15 15 0 0 1 20 0" />
      <path
        className="gi-wifi-slash"
        d="m2 2 20 20"
        pathLength={1}
        strokeDasharray="1 1"
      />
    </>
  ),
  bell: () => (
    <>
      <path className="gi-t gi-bell-ring" d="M4 2C2.8 3.7 2 5.7 2 8" />
      <path className="gi-t gi-bell-ring" d="M22 8c0-2.3-.8-4.3-2-6" />
      <path className="gi-bell-clapper" d="M10.27 21a2 2 0 0 0 3.46 0" />
      <path
        className="gi-t gi-bell-body"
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
    <>
      <style href="gooseui-animated-icon" precedence="default">
        {STYLES}
      </style>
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
        className={cn("size-6 shrink-0 overflow-visible", className)}
        {...props}
      >
        {ICONS[name](id)}
      </svg>
    </>
  )
}
