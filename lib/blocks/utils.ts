/**
 * Utility functions for GooseUI Blocks (client-safe)
 */

import type { FileTreeItem } from "./declarations"
import { getBlockById } from "./metadata"

/**
 * Registry base path
 */
const _REGISTRY_PATH = "registry/gooseui/blocks"

/**
 * Get the file path for a block component
 */
export function getBlockFilePath(id: string): string {
  const block = getBlockById(id)
  if (!block) return ""

  // For now, we use a mapping. In the future, this could be automatic.
  const idToFile: Record<string, string> = {
    "header-01": "headers/header-simple.tsx",
    "header-02": "headers/header-with-cta.tsx",
    "header-03": "headers/header-auth.tsx",
    "header-04": "headers/header-navigation-menu.tsx",
    "header-05": "headers/header-mega-menu.tsx",
    "header-11": "headers/header-morphing.tsx",
    "header-12": "headers/header-announcement.tsx",
    "header-13": "headers/header-docs.tsx",
    "header-14": "headers/header-floating.tsx",
    "header-15": "headers/header-portfolio.tsx",
    "header-16": "headers/header-centered.tsx",
    "header-17": "headers/header-capsule.tsx",
    "header-18": "headers/header-game.tsx",
    "header-19": "headers/header-shop.tsx",
    "header-20": "headers/header-two-tier.tsx",
    "header-21": "headers/header-newsroom.tsx",
    "header-22": "headers/header-cobrand.tsx",
    "hero-01": "hero/hero-classic.tsx",
    "hero-02": "hero/hero-split.tsx",
    "dashboard-02": "admin/collection-list.tsx",
    "dashboard-03": "admin/record-form.tsx",
    "dashboard-04": "admin/record-versions.tsx",
    "hero-15": "hero/hero-cover.tsx",
    "prices-01": "prices/price-list.tsx",
    "hero-16": "hero/hero-centered.tsx",
    "benefits-01": "features/feature-list.tsx",
    "benefits-02": "features/feature-bento.tsx",
    "steps-01": "content/steps.tsx",
    "numbers-01": "content/key-numbers.tsx",
    "faq-02": "content/faq-split.tsx",
    "logos-01": "marketing/logo-row.tsx",
    "plans-01": "prices/plans.tsx",
    "contact-01": "contacts/contact-form.tsx",
    "team-01": "team/team-grid.tsx",
    "locations-01": "contacts/locations.tsx",
    "story-01": "content/story.tsx",
    "gallery-01": "content/photo-gallery.tsx",
    "reviews-01": "reviews/reviews-grid.tsx",
    "cta-01": "marketing/call-to-action.tsx",
    "hero-17": "hero/hero-signup.tsx",
    "hero-18": "hero/hero-wide.tsx",
    "benefits-03": "features/feature-split.tsx",
    "benefits-04": "features/feature-photo.tsx",
    "benefits-05": "features/feature-table.tsx",
    "steps-02": "content/step-cards.tsx",
    "steps-03": "content/step-timeline.tsx",
    "numbers-02": "content/numbers-panel.tsx",
    "numbers-03": "content/numbers-beside.tsx",
    "logos-02": "marketing/logo-grid.tsx",
    "logos-03": "marketing/logo-marquee.tsx",
    "plans-02": "prices/plan-picker.tsx",
    "plans-03": "prices/plan-rows.tsx",
    "prices-02": "prices/price-cards.tsx",
    "prices-03": "prices/price-table.tsx",
    "faq-03": "faq/faq-columns.tsx",
    "faq-04": "faq/faq-cards.tsx",
    "contact-02": "contacts/contact-cards.tsx",
    "contact-03": "contacts/contact-photo.tsx",
    "locations-02": "contacts/location-list.tsx",
    "locations-03": "contacts/location-map.tsx",
    "team-02": "team/team-list.tsx",
    "team-03": "team/team-portraits.tsx",
    "reviews-02": "reviews/review-slider.tsx",
    "reviews-03": "reviews/review-columns.tsx",
    "story-02": "content/story-wide.tsx",
    "story-03": "content/story-panel.tsx",
    "gallery-02": "content/gallery-captions.tsx",
    "gallery-03": "content/gallery-strip.tsx",
    "cta-02": "marketing/cta-bar.tsx",
    "cta-03": "marketing/cta-signup.tsx",
    "footer-04": "footers/footer-contacts.tsx",
    "footer-05": "footers/footer-line.tsx",
    "web3-04": "web3/tap-coin.tsx",
    "marketing-02": "marketing/pricing-table.tsx",
    "footer-01": "footers/footer-simple.tsx",
    "footer-02": "footers/footer-columns.tsx",
    "footer-03": "footers/footer-newsletter.tsx",
  }

  const categoryFolder =
    block.category === "e-commerce" ? "ecommerce" : block.category
  return idToFile[id] || `${categoryFolder}/${id}.tsx`
}

/**
 * Extract clean code from markdown code blocks
 * Removes the ```tsx wrapper if present
 */
export function getCleanCode(code: string): string {
  const codeBlockRegex =
    /```(?:tsx|typescript|javascript|js|jsx|ts|[a-z]*)\n([\s\S]*?)```/g
  const match = codeBlockRegex.exec(code)
  return match ? match[1].trim() : code.trim()
}

/**
 * Get file extension icon
 */
export function getFileIcon(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() || ""
  const icons: Record<string, string> = {
    tsx: "react",
    ts: "typescript",
    js: "javascript",
    jsx: "react",
    css: "css",
    json: "json",
    md: "markdown",
    mdx: "markdown",
  }
  return icons[ext] || "file"
}

/**
 * Find the first file in a file tree (for initial display)
 */
export function findFirstFile(tree: FileTreeItem[]): FileTreeItem | null {
  for (const item of tree) {
    if (item.type === "file") {
      return item
    }
    if (item.type === "folder" && item.children.length > 0) {
      const found = findFirstFile(item.children)
      if (found) return found
    }
  }
  return null
}
