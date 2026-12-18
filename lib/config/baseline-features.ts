/**
 * Baseline feature dependencies for components
 *
 * Only list components that use features worth documenting.
 * Most components use flexbox/transitions which are Widely Available (98%+)
 * and don't need to be listed here.
 *
 * @see https://github.com/web-platform-dx/web-features
 * @see https://web.dev/baseline
 */

import { type BaselineFeature, getBaselineStatus } from "@/lib/baseline"

/** Local Baseline data for the features used by the overlay documentation. */
const overlayFeatures = new Map<string, BaselineFeature>([
  // https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
  ["popover", { name: "Popover", status: "newly", year: 2025 }],
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning
  [
    "anchor-positioning",
    { name: "Anchor positioning", status: "newly", year: 2026 },
  ],
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style
  ["starting-style", { name: "@starting-style", status: "newly", year: 2024 }],
  // https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior
  [
    "transition-behavior",
    { name: "transition-behavior", status: "newly", year: 2024 },
  ],
])

export async function getDocsBaselineStatus(
  featureId: string,
): Promise<BaselineFeature> {
  return overlayFeatures.get(featureId) ?? getBaselineStatus(featureId)
}

export const COMPONENT_BASELINE_FEATURES: Record<string, string[]> = {
  // Components with CSS Scroll Snap
  carousel: ["scroll-snap"],

  // Future components might use:
  // popover: ["popover"],                    // Newly Available 2024
  // tooltip-anchor: ["anchor-positioning"],  // Limited
  // dialog: ["dialog"],                      // Widely Available 2022
}

/**
 * Get baseline features for a component
 */
export function getComponentBaselineFeatures(
  slug: string,
): string[] | undefined {
  return COMPONENT_BASELINE_FEATURES[slug]
}

/**
 * Tailwind class to Feature ID mapping reference
 *
 * | Tailwind class | Feature ID |
 * |----------------|------------|
 * | snap-x, snap-y, snap-mandatory | scroll-snap |
 * | @container | container-queries |
 * | anchor-* | anchor-positioning |
 * | popover | popover |
 * | view-transition-* | view-transitions |
 */
