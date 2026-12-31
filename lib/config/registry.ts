/**
 * Registry configuration for GooseUI components
 *
 * When adding a new component:
 * 1. Add entry to REGISTRY_ITEMS with slug and type
 * 2. The registryUrl will be auto-generated as: https://gooseui.pro/r/{slug}.json
 * 3. DocsPageNav will automatically use this URL for "Open in v0" and other AI tools
 */

export const REGISTRY_BASE_URL = "https://gooseui.pro/r"

/**
 * Registry namespace for shadcn CLI
 * When registered in shadcn, flip this to true and use "@gooseui" format
 */
export const REGISTRY_IS_OFFICIAL = true
export const REGISTRY_NAMESPACE = "@gooseui"

export type RegistryItemType = "component" | "effect" | "hook" | "lib"

export interface RegistryItem {
  /** URL slug, e.g., "button", "animated-timer" */
  slug: string
  /** Display name */
  name: string
  /** Item type */
  type: RegistryItemType
  /** Optional custom registry filename (defaults to {slug}.json) */
  registryFile?: string
  /**
   * Slug of the item this one is another format of: React + CSS Modules
   * (@gooseui/{slug}-css) of a Tailwind component. A variant has no docs page
   * or navigation entry of its own; it lives on the page of that component.
   */
  variantOf?: string
}

/**
 * React + CSS Modules versions published in registry.json as {slug}-css:
 * [component slug, display name]. Switch is listed too: its module was published
 * first and keeps its own docs form (snippet.module).
 */
const CSS_MODULE_VARIANTS: [slug: string, name: string][] = [
  ["3d-decorations", "3D Decorations"],
  ["category-hero", "Category Hero"],
  ["switch", "Switch"],
  ["empty", "Empty"],
  ["slide-to-confirm", "Slide to Confirm"],
  ["loading-overlay", "Loading Overlay"],
  ["date-picker", "Date Picker"],
  ["hover-card", "Hover Card"],
  ["attachment", "Attachment"],
  ["bubble", "Bubble"],
  ["message", "Message"],
  ["marker", "Marker"],
  ["trace", "Trace"],
  ["message-scroller", "Message Scroller"],
  ["questionnaire", "Questionnaire"],
  ["code-block", "Code Block"],
  ["split-button", "Split Button"],
  ["weekly-hours", "Weekly Hours"],
  ["dynamic-grid-gallery", "Dynamic Grid Gallery"],
  ["button", "Button"],
  ["badge", "Badge"],
  ["card", "Card"],
  ["input", "Input"],
  ["separator", "Separator"],
  ["kbd", "Kbd"],
  ["spinner", "Spinner"],
  ["aspect-ratio", "Aspect Ratio"],
  ["alert", "Alert"],
  ["typography", "Typography"],
  ["checkbox", "Checkbox"],
  ["radio", "Radio"],
  ["toggle", "Toggle"],
  ["toggle-group", "Toggle Group"],
  ["progress", "Progress"],
  ["avatar", "Avatar"],
  ["skeleton", "Skeleton"],
  ["table", "Table"],
  ["button-group", "Button Group"],
  ["item", "Item"],
  ["field", "Field"],
  ["form", "Form"],
  ["input-group", "Input Group"],
  ["breadcrumb", "Breadcrumb"],
  ["collapsible", "Collapsible"],
  ["scroll-container", "Scroll Container"],
  ["tabs", "Tabs"],
  ["adaptive-grid", "Adaptive Grid"],
  ["masonry-grid", "Masonry Grid"],
  ["tooltip", "Tooltip"],
  ["hint", "Hint"],
  ["dropdown-menu", "Dropdown Menu"],
  ["dialog", "Dialog"],
  ["sheet", "Sheet"],
  ["popover", "Popover"],
  ["alert-dialog", "Alert Dialog"],
  ["drawer", "Drawer"],
  ["hover-scroll-screenshot", "Hover Scroll Screenshot"],
  ["step-progress", "Step Progress"],
  ["scroll-progress", "Scroll Progress"],
  ["relative-time", "Relative Time"],
  ["sliding-number", "Sliding Number"],
  ["paint-roller-loader", "Paint Roller Loader"],
  ["ripple-loader", "Ripple Loader"],
  ["copy-button", "Copy Button"],
  ["copy-field", "Copy Field"],
  ["animated-timer", "Animated Timer"],
  ["digital-clock", "Digital Clock"],
  ["stacking-cards", "Stacking Cards"],
  ["silhouette-reveal", "Silhouette Reveal"],
  ["range-slider", "Range Slider"],
  ["language-switcher", "Language Switcher"],
  ["progress-ring", "Progress Ring"],
  ["rating", "Rating"],
  ["rating-breakdown", "Rating Breakdown"],
  ["marquee", "Marquee"],
  ["theme-toggle", "Theme Toggle"],
  ["details-accordion", "Details Accordion"],
  ["pagination", "Pagination"],
  ["compare-slider", "Compare Slider"],
  ["slider", "Slider"],
  ["burger-button", "Burger Button"],
  ["scroll-spy", "ScrollSpy"],
  ["fade-scroller", "Fade Scroller"],
  ["otp-input", "OTP Input"],
  ["install-command", "Install Command"],
  ["gauge", "Gauge"],
  ["stat-counter", "Stat Counter"],
  ["floating-label-input", "Floating Label Input"],
  ["select", "Select"],
  ["resizable", "Resizable"],
  ["video-dialog", "Video Dialog"],
  ["notification-prompt", "Notification Prompt"],
  ["toc-scrollspy", "Table of Contents"],
  ["responsive-hint", "Responsive Hint"],
  ["testimonial-rotator", "Testimonial Rotator"],
  ["add-to-calendar", "Add to Calendar"],
  ["option-picker", "Option Picker"],
  ["timeline", "Timeline"],
  ["corner-badge", "Corner Badge"],
  ["scroll-to-top", "Scroll To Top"],
  ["share-buttons", "Share Buttons"],
  ["baseline-status", "Baseline Status"],
  ["card-fan", "Card Fan"],
  ["star-field", "Star Field"],
  ["avatar-group", "Avatar Group"],
  ["promo-banner", "Promo Banner"],
  ["signature-pad", "Signature Pad"],
  ["scratch-card", "Scratch Card"],
  ["toast", "Toast"],
  ["device-frame", "Device Frame"],
  ["morphing-dialog", "Morphing Dialog"],
  ["searchbar", "Searchbar"],
  ["tag-input", "Tag Input"],
  ["rotary-dial", "Rotary Dial"],
  ["video-synced-steps", "Video Synced Steps"],
  ["radar-chart", "Radar Chart"],
  ["quantity-slider", "Quantity Slider"],
  ["activity-heatmap", "Activity Heatmap"],
  ["calendar", "Calendar"],
  ["menubar", "Menubar"],
  ["context-menu", "Context Menu"],
  ["image-viewer", "Image Viewer"],
  ["chart", "Chart"],
  ["combobox", "Combobox"],
  ["cookie-consent", "Cookie Consent"],
  ["step-wizard", "Step Wizard"],
  ["dropzone", "Dropzone"],
  ["sidebar", "Sidebar"],
  ["phone-input", "Phone Input"],
  ["prompt-input", "Prompt Input"],
  ["video-hover-preview", "Video Hover Preview"],
  ["carousel", "Carousel"],
  ["github-star-dialog", "GitHub Star Dialog"],
  ["booking-calendar", "Booking Calendar"],
  ["gantt-chart", "Gantt Chart"],
  ["story-player", "Story Player"],
  ["theme-customizer", "Theme Customizer"],
  ["data-table", "Data Table"],
  ["search-panel", "Search Panel"],
  ["announcement-bar", "Announcement Bar"],
  ["cart-popover", "Cart Popover"],
  ["contact-popover", "Contact Popover"],
]

/**
 * All registered components and effects
 * Add new items here when creating new components
 */
export const REGISTRY_ITEMS: RegistryItem[] = [
  // Components
  { slug: "announcement-bar", name: "Announcement Bar", type: "component" },
  { slug: "cart-popover", name: "Cart Popover", type: "component" },
  { slug: "contact-popover", name: "Contact Popover", type: "component" },
  { slug: "3d-decorations", name: "3D Decorations", type: "component" },
  { slug: "category-hero", name: "Category Hero", type: "component" },
  { slug: "attachment", name: "Attachment", type: "component" },
  { slug: "bubble", name: "Bubble", type: "component" },
  { slug: "code-block", name: "Code Block", type: "component" },
  { slug: "date-picker", name: "Date Picker", type: "component" },
  {
    slug: "dynamic-grid-gallery",
    name: "Dynamic Grid Gallery",
    type: "component",
  },
  { slug: "empty", name: "Empty", type: "component" },
  { slug: "hover-card", name: "Hover Card", type: "component" },
  { slug: "loading-overlay", name: "Loading Overlay", type: "component" },
  { slug: "marker", name: "Marker", type: "component" },
  { slug: "message", name: "Message", type: "component" },
  { slug: "message-scroller", name: "Message Scroller", type: "component" },
  { slug: "questionnaire", name: "Questionnaire", type: "component" },
  { slug: "slide-to-confirm", name: "Slide to Confirm", type: "component" },
  { slug: "split-button", name: "Split Button", type: "component" },
  { slug: "trace", name: "Trace", type: "component" },
  { slug: "weekly-hours", name: "Weekly Hours", type: "component" },
  { slug: "card-fan", name: "Card Fan", type: "component" },
  { slug: "star-field", name: "Star Field", type: "component" },
  { slug: "avatar-group", name: "Avatar Group", type: "component" },
  { slug: "circular-text", name: "Circular Text", type: "effect" },
  { slug: "combobox", name: "Combobox", type: "component" },
  { slug: "context-menu", name: "Context Menu", type: "component" },
  { slug: "data-table", name: "Data Table", type: "component" },
  { slug: "device-frame", name: "Device Frame", type: "component" },
  { slug: "masonry-grid", name: "Masonry Grid", type: "component" },
  { slug: "prompt-input", name: "Prompt Input", type: "component" },
  { slug: "scratch-card", name: "Scratch Card", type: "component" },
  { slug: "select", name: "Select", type: "component" },
  { slug: "story-player", name: "Story Player", type: "component" },
  { slug: "tag-input", name: "Tag Input", type: "component" },
  { slug: "popover", name: "Popover", type: "component" },
  { slug: "avatar", name: "Avatar", type: "component" },
  { slug: "table", name: "Table", type: "component" },
  { slug: "progress", name: "Progress", type: "component" },
  { slug: "spinner", name: "Spinner", type: "component" },
  { slug: "alert", name: "Alert", type: "component" },
  { slug: "field", name: "Field", type: "component" },
  { slug: "form", name: "Form", type: "component" },
  { slug: "input-group", name: "Input Group", type: "component" },
  { slug: "button-group", name: "Button Group", type: "component" },
  { slug: "pagination", name: "Pagination", type: "component" },
  { slug: "item", name: "Item", type: "component" },
  { slug: "alert-dialog", name: "Alert Dialog", type: "component" },
  { slug: "drawer", name: "Drawer", type: "component" },
  { slug: "menubar", name: "Menubar", type: "component" },
  { slug: "sidebar", name: "Sidebar", type: "component" },
  { slug: "resizable", name: "Resizable", type: "component" },
  { slug: "aspect-ratio", name: "Aspect Ratio", type: "component" },
  { slug: "chart", name: "Chart", type: "component" },
  { slug: "calendar", name: "Calendar", type: "component" },
  { slug: "tooltip", name: "Tooltip", type: "component" },
  { slug: "dropdown-menu", name: "Dropdown Menu", type: "component" },
  { slug: "language-switcher", name: "Language Switcher", type: "component" },
  { slug: "dialog", name: "Dialog", type: "component" },
  { slug: "sheet", name: "Sheet", type: "component" },
  { slug: "tabs", name: "Tabs", type: "component" },
  { slug: "collapsible", name: "Collapsible", type: "component" },
  { slug: "theme-toggle", name: "Theme Toggle", type: "component" },
  { slug: "toggle-group", name: "Toggle Group", type: "component" },
  { slug: "toggle", name: "Toggle", type: "component" },
  { slug: "breadcrumb", name: "Breadcrumb", type: "component" },
  { slug: "skeleton", name: "Skeleton", type: "component" },
  { slug: "kbd", name: "Kbd", type: "component" },
  { slug: "badge", name: "Badge", type: "component" },
  { slug: "separator", name: "Separator", type: "component" },
  { slug: "button", name: "Button", type: "component" },
  { slug: "card", name: "Card", type: "component" },
  { slug: "input", name: "Input", type: "component" },
  { slug: "checkbox", name: "Checkbox", type: "component" },
  { slug: "radio", name: "Radio", type: "component" },
  { slug: "switch", name: "Switch", type: "component" },
  { slug: "animated-timer", name: "Animated Timer", type: "component" },
  { slug: "toast", name: "Toast", type: "component" },
  { slug: "typography", name: "Typography", type: "component" },
  { slug: "theme-customizer", name: "Theme Customizer", type: "component" },
  { slug: "carousel", name: "Carousel", type: "component" },
  { slug: "digital-clock", name: "Digital Clock", type: "component" },
  { slug: "baseline-status", name: "Baseline Status", type: "component" },
  { slug: "promo-banner", name: "Promo Banner", type: "component" },
  {
    slug: "github-star-dialog",
    name: "GitHub Star Dialog",
    type: "component",
  },
  { slug: "morphing-dialog", name: "Morphing Dialog", type: "component" },
  { slug: "morphing-header", name: "Morphing Header", type: "component" },
  { slug: "scroll-container", name: "Scroll Container", type: "component" },
  { slug: "scroll-progress", name: "Scroll Progress", type: "component" },
  { slug: "scroll-to-top", name: "Scroll To Top", type: "component" },
  { slug: "adaptive-grid", name: "Adaptive Grid", type: "component" },
  { slug: "slider", name: "Slider", type: "component" },
  { slug: "stacking-cards", name: "Stacking Cards", type: "component" },
  { slug: "reveal-on-scroll", name: "Reveal on Scroll", type: "effect" },
  { slug: "hint", name: "Hint", type: "component" },
  { slug: "search-panel", name: "Search Panel", type: "component" },

  // Effects
  { slug: "border-beam", name: "Border Beam", type: "effect" },
  { slug: "booking-calendar", name: "Booking Calendar", type: "component" },
  { slug: "compare-slider", name: "Compare Slider", type: "component" },
  { slug: "corner-badge", name: "Corner Badge", type: "component" },
  {
    slug: "hover-scroll-screenshot",
    name: "Hover Scroll Screenshot",
    type: "component",
  },
  { slug: "marquee", name: "Marquee", type: "component" },
  { slug: "option-picker", name: "Option Picker", type: "component" },
  { slug: "phone-input", name: "Phone Input", type: "component" },
  { slug: "quantity-slider", name: "Quantity Slider", type: "component" },
  { slug: "range-slider", name: "Range Slider", type: "component" },
  { slug: "rating-breakdown", name: "Rating Breakdown", type: "component" },
  { slug: "rating", name: "Rating", type: "component" },
  { slug: "signature-pad", name: "Signature Pad", type: "component" },
  { slug: "step-progress", name: "Step Progress", type: "component" },
  { slug: "step-wizard", name: "Step Wizard", type: "component" },
  {
    slug: "testimonial-rotator",
    name: "Testimonial Rotator",
    type: "component",
  },
  { slug: "video-dialog", name: "Video Dialog", type: "component" },
  {
    slug: "video-hover-preview",
    name: "Video Hover Preview",
    type: "component",
  },
  { slug: "video-synced-steps", name: "Video Synced Steps", type: "component" },
  { slug: "searchbar", name: "Searchbar", type: "component" },
  { slug: "burger-button", name: "Burger Button", type: "component" },
  { slug: "confetti", name: "Confetti", type: "effect" },
  { slug: "cookie-consent", name: "Cookie Consent", type: "component" },
  { slug: "copy-button", name: "Copy Button", type: "component" },
  { slug: "copy-field", name: "Copy Field", type: "component" },
  { slug: "details-accordion", name: "Details Accordion", type: "component" },
  { slug: "dropzone", name: "Dropzone", type: "component" },
  {
    slug: "floating-label-input",
    name: "Floating Label Input",
    type: "component",
  },
  { slug: "install-command", name: "Install Command", type: "component" },
  {
    slug: "notification-prompt",
    name: "Notification Prompt",
    type: "component",
  },
  { slug: "mega-menu", name: "Mega Menu", type: "component" },
  { slug: "otp-input", name: "OTP Input", type: "component" },
  {
    slug: "paint-roller-loader",
    name: "Paint Roller Loader",
    type: "component",
  },
  { slug: "progress-ring", name: "Progress Ring", type: "component" },
  { slug: "relative-time", name: "Relative Time", type: "component" },
  { slug: "responsive-hint", name: "Responsive Hint", type: "component" },
  { slug: "ripple-loader", name: "Ripple Loader", type: "component" },
  { slug: "scroll-spy", name: "ScrollSpy", type: "component" },
  { slug: "share-buttons", name: "Share Buttons", type: "component" },
  { slug: "timeline", name: "Timeline", type: "component" },
  { slug: "toc-scrollspy", name: "Table of Contents", type: "component" },
  { slug: "use-copy-to-clipboard", name: "useCopyToClipboard", type: "hook" },
  { slug: "use-file-drop", name: "useFileDrop", type: "hook" },
  { slug: "use-now", name: "useNow", type: "hook" },
  {
    slug: "use-notification-permission",
    name: "useNotificationPermission",
    type: "hook",
  },
  { slug: "use-scroll-spy", name: "useScrollSpy", type: "hook" },
  { slug: "activity-heatmap", name: "Activity Heatmap", type: "component" },
  { slug: "click-sparks", name: "Click Sparks", type: "effect" },
  { slug: "dashed-line", name: "Dashed Line", type: "effect" },
  { slug: "dither-background", name: "Dither Background", type: "effect" },
  { slug: "fade-scroller", name: "Fade Scroller", type: "component" },
  { slug: "gantt-chart", name: "Gantt Chart", type: "component" },
  { slug: "gauge", name: "Gauge", type: "component" },
  { slug: "highlight-text", name: "Highlight Text", type: "effect" },
  { slug: "image-viewer", name: "Image Viewer", type: "component" },
  { slug: "mesh-gradient", name: "Mesh Gradient", type: "effect" },
  { slug: "radar-chart", name: "Radar Chart", type: "component" },
  { slug: "rotary-dial", name: "Rotary Dial", type: "component" },
  { slug: "rotating-text", name: "Rotating Text", type: "effect" },
  { slug: "scroll-word-reveal", name: "Scroll Word Reveal", type: "effect" },
  { slug: "silhouette-reveal", name: "Silhouette Reveal", type: "component" },
  { slug: "stat-counter", name: "Stat Counter", type: "component" },
  { slug: "theme-transition", name: "Theme Transition", type: "effect" },
  { slug: "use-keyboard-layout", name: "useKeyboardLayout", type: "hook" },
  { slug: "add-to-calendar", name: "Add to Calendar", type: "component" },
  { slug: "ics", name: "ics", type: "lib" },
  { slug: "phone-countries", name: "phone-countries", type: "lib" },
  {
    slug: "theme-view-transition",
    name: "theme-view-transition",
    type: "lib",
  },
  {
    slug: "use-deferred-interaction",
    name: "useDeferredInteraction",
    type: "hook",
  },
  { slug: "use-horizontal-wheel", name: "useHorizontalWheel", type: "hook" },
  { slug: "use-keyboard-fit", name: "useKeyboardFit", type: "hook" },
  { slug: "use-near-viewport", name: "useNearViewport", type: "hook" },
  { slug: "use-scroll-threshold", name: "useScrollThreshold", type: "hook" },
  { slug: "use-sound-effects", name: "useSoundEffects", type: "hook" },

  // React + CSS Modules (@gooseui/{slug}-css): on the page of their component
  ...CSS_MODULE_VARIANTS.map(
    ([slug, name]): RegistryItem => ({
      slug: `${slug}-css`,
      name: `${name} (CSS Modules)`,
      type: "component",
      variantOf: slug,
    }),
  ),
]

/**
 * Registry item of the React + CSS Modules version of a component, if published
 */
export function getCssModuleVariant(slug: string): RegistryItem | undefined {
  return REGISTRY_ITEMS.find((i) => i.variantOf === slug)
}

/**
 * Get registry URL for a component/effect by slug
 */
export function getRegistryUrl(slug: string): string | undefined {
  const item = REGISTRY_ITEMS.find((i) => i.slug === slug)
  if (!item) return undefined

  const filename = item.registryFile || `${slug}.json`
  return `${REGISTRY_BASE_URL}/${filename}`
}

/**
 * Get registry item by slug
 */
export function getRegistryItem(slug: string): RegistryItem | undefined {
  return REGISTRY_ITEMS.find((i) => i.slug === slug)
}

/**
 * Get all items by type. Format variants (CSS Modules) are not separate
 * components, so they are left out.
 */
export function getRegistryItemsByType(type: RegistryItemType): RegistryItem[] {
  return REGISTRY_ITEMS.filter((i) => i.type === type && !i.variantOf)
}

/**
 * Get install package name for CLI
 * Returns short format (@gooseui/button) if officially registered,
 * otherwise returns full URL (https://gooseui.pro/r/button.json)
 */
export function getInstallPackageName(slug: string): string {
  if (REGISTRY_IS_OFFICIAL) {
    return `${REGISTRY_NAMESPACE}/${slug}`
  }
  return `${REGISTRY_BASE_URL}/${slug}.json`
}
