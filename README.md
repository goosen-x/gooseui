<div align="center">

<img src="https://raw.githubusercontent.com/gooselabs-x/gooseui/main/public/favicon/favicon-color.svg" width="96" height="96" alt="GooseUI logo">

# GooseUI

**shadcn/ui components that ship as little JavaScript as possible.**

[![License: MIT](https://img.shields.io/badge/license-MIT-3b82f6?style=flat)](https://github.com/gooselabs-x/gooseui/blob/main/LICENSE)
[![shadcn registry](https://img.shields.io/badge/shadcn-registry-18181b?style=flat)](https://ui.shadcn.com/docs/directory)
[![Website](https://img.shields.io/badge/site-gooseui.pro-059669?style=flat)](https://gooseui.pro)
[![GitHub stars](https://img.shields.io/github/stars/gooselabs-x/gooseui?style=flat&color=6b7280)](https://github.com/gooselabs-x/gooseui/stargazers)

[Documentation](https://gooseui.pro/docs) · [Components](https://gooseui.pro/docs/components) · [Blocks](https://gooseui.pro/docs/blocks) · [Русская версия](https://gooseui.pro/ru)

Also on [shadcn directory](https://ui.shadcn.com/docs/directory?q=gooseui) · [21st.dev](https://21st.dev/@goosen-x/library/gooseui) · [Shoogle](https://shoogle.dev/directory/gooseui)

<br>

<a href="https://gooseui.pro">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/gooselabs-x/gooseui/main/.github/assets/hero-dark.png">
    <img src="https://raw.githubusercontent.com/gooselabs-x/gooseui/main/.github/assets/hero-light.png" alt="GooseUI home page" width="860">
  </picture>
</a>

</div>

<br>

State lives in native HTML (`<details>`, `<dialog>`, `popover`, radio inputs with `:has()`), motion in CSS (scroll-driven animations, View Transitions, `@starting-style`). A component becomes a client component only when there is no way around it, so your pages keep their PageSpeed score.

**142 components, 58 page blocks, 13 effects and 12 hooks.** Browse the docs in English or Russian.

For catalog maintainers, the [live registry](https://gooseui.pro/r/registry.json) lists installable items, including CSS Modules variants and shared dependencies. Refresh existing items from `https://gooseui.pro/r/{name}.json` to pick up source changes.

## Build a site with one prompt

Give a coding agent with web access a brief like this.

> Follow https://gooseui.pro/gooseui.md and build a bakery storefront with a seasonal menu and a pickup basket. Use the look of a printed menu. Test the order flow on mobile and desktop.

For repeated use in Codex, install the [skill](skills/gooseui/SKILL.md) and connect the read-only MCP server.

```bash
npx skills add gooselabs-x/gooseui --skill gooseui -a codex
codex mcp add gooselabs --url https://gooseui.pro/api/mcp
```

Start a new session and write `$gooseui` followed by your brief. The MCP server suggests components, searches the registry, reads their source and generates installation commands. Clients that support MCP prompts can use `build_site` with a `brief` argument.

## Install

GooseUI is an official shadcn registry, so components install with the shadcn CLI:

```bash
npx shadcn@latest add @gooseui/button
```

Prefer another package manager? Use `pnpm dlx`, `yarn dlx` or `bunx --bun` instead of `npx`. The code is copied into your project, there is no package to keep up to date.

## Why GooseUI

| Principle | What it means |
|---|---|
| **Server first** | About 40% of the registry sends no JavaScript at all. The rest loads only the script it needs, and `measure-js` reports the weight of every item. |
| **Almost no dependencies** | Most items import only `react` and `cn`. No Radix, no Motion. The exceptions: `class-variance-authority` (Button, Toggle, Toggle Group, Typography), `lucide-react` (Dialog, Details Accordion, Breadcrumb), `next-themes` (Theme Customizer, Theme Transition). |
| **Baseline** | Core behaviour relies on Baseline features. Newer CSS (anchor positioning, `interestfor`, `corner-shape`) is a progressive enhancement with a fallback. Every docs page shows a support table and checks your browser. |
| **Works without JavaScript** | Accordion, tabs, switch, hint, skeletons, marquee and the language switcher keep working with JavaScript disabled. |
| **Three formats** | Use React with Tailwind, React with CSS Modules (for example, `npx shadcn@latest add @gooseui/switch-css`), or standalone HTML and CSS. Select HTML under Installation to copy the example or open it in CodePen. Each standalone example includes its theme tokens, dark styles and any vanilla JavaScript it needs. |
| **Theme tokens** | Colors come from shadcn CSS variables, so dark mode and the theme customizer apply to everything. |
| **Accessible** | Keyboard support, focus rings, ARIA states and `prefers-reduced-motion` in every animated item. |

## What's inside

Every name links to its docs page with a live demo.

### Components

| Group | Items |
|-------|-------|
| Inputs | [Booking Calendar](https://gooseui.pro/docs/components/booking-calendar), [Button](https://gooseui.pro/docs/components/button), [Button Group](https://gooseui.pro/docs/components/button-group), [Calendar](https://gooseui.pro/docs/components/calendar), [Checkbox](https://gooseui.pro/docs/components/checkbox), [Combobox](https://gooseui.pro/docs/components/combobox), [Date Picker](https://gooseui.pro/docs/components/date-picker), [Dropzone](https://gooseui.pro/docs/components/dropzone), [Field](https://gooseui.pro/docs/components/field), [Floating Label Input](https://gooseui.pro/docs/components/floating-label-input), [Form](https://gooseui.pro/docs/components/form), [Input](https://gooseui.pro/docs/components/input), [Input Group](https://gooseui.pro/docs/components/input-group), [Option Picker](https://gooseui.pro/docs/components/option-picker), [OTP Input](https://gooseui.pro/docs/components/otp-input), [Phone Input](https://gooseui.pro/docs/components/phone-input), [Prompt Input](https://gooseui.pro/docs/components/prompt-input), [Quantity Slider](https://gooseui.pro/docs/components/quantity-slider), [Questionnaire](https://gooseui.pro/docs/components/questionnaire), [Radio](https://gooseui.pro/docs/components/radio), [Range Slider](https://gooseui.pro/docs/components/range-slider), [Rating](https://gooseui.pro/docs/components/rating), [Rotary Dial](https://gooseui.pro/docs/components/rotary-dial), [Search Panel](https://gooseui.pro/docs/components/search-panel), [Searchbar](https://gooseui.pro/docs/components/searchbar), [Select](https://gooseui.pro/docs/components/select), [Signature Pad](https://gooseui.pro/docs/components/signature-pad), [Slide to Confirm](https://gooseui.pro/docs/components/slide-to-confirm), [Slider](https://gooseui.pro/docs/components/slider), [Split Button](https://gooseui.pro/docs/components/split-button), [Step Wizard](https://gooseui.pro/docs/components/step-wizard), [Switch](https://gooseui.pro/docs/components/switch), [Tag Input](https://gooseui.pro/docs/components/tag-input), [Toggle](https://gooseui.pro/docs/components/toggle), [Toggle Group](https://gooseui.pro/docs/components/toggle-group), [Weekly Hours](https://gooseui.pro/docs/components/weekly-hours) |
| Display | [Animated Timer](https://gooseui.pro/docs/components/animated-timer), [Avatar](https://gooseui.pro/docs/components/avatar), [Avatar Group](https://gooseui.pro/docs/components/avatar-group), [Badge](https://gooseui.pro/docs/components/badge), [Baseline Status](https://gooseui.pro/docs/components/baseline-status), [Bubble](https://gooseui.pro/docs/components/bubble), [Code Block](https://gooseui.pro/docs/components/code-block), [Copy Field](https://gooseui.pro/docs/components/copy-field), [Corner Badge](https://gooseui.pro/docs/components/corner-badge), [Details Accordion](https://gooseui.pro/docs/components/details-accordion), [Device Frame](https://gooseui.pro/docs/components/device-frame), [Digital Clock](https://gooseui.pro/docs/components/digital-clock), [Item](https://gooseui.pro/docs/components/item), [Kbd](https://gooseui.pro/docs/components/kbd), [Message](https://gooseui.pro/docs/components/message), [Rating Breakdown](https://gooseui.pro/docs/components/rating-breakdown), [Relative Time](https://gooseui.pro/docs/components/relative-time), [Scroll Progress](https://gooseui.pro/docs/components/scroll-progress), [Stacking Cards](https://gooseui.pro/docs/components/stacking-cards), [Timeline](https://gooseui.pro/docs/components/timeline), [Typography](https://gooseui.pro/docs/components/typography) |
| Data | [Activity Heatmap](https://gooseui.pro/docs/components/activity-heatmap), [Chart](https://gooseui.pro/docs/components/chart), [Data Table](https://gooseui.pro/docs/components/data-table), [Gantt Chart](https://gooseui.pro/docs/components/gantt-chart), [Gauge](https://gooseui.pro/docs/components/gauge), [Radar Chart](https://gooseui.pro/docs/components/radar-chart), [Sliding Number](https://gooseui.pro/docs/components/sliding-number), [Stat Counter](https://gooseui.pro/docs/components/stat-counter), [Table](https://gooseui.pro/docs/components/table), [Trace](https://gooseui.pro/docs/components/trace) |
| Media | [3D Decorations](https://gooseui.pro/docs/components/3d-decorations), [Attachment](https://gooseui.pro/docs/components/attachment), [Card Fan](https://gooseui.pro/docs/components/card-fan), [Carousel](https://gooseui.pro/docs/components/carousel), [Compare Slider](https://gooseui.pro/docs/components/compare-slider), [Dynamic Grid Gallery](https://gooseui.pro/docs/components/dynamic-grid-gallery), [Hover Scroll Screenshot](https://gooseui.pro/docs/components/hover-scroll-screenshot), [Image Viewer](https://gooseui.pro/docs/components/image-viewer), [Silhouette Reveal](https://gooseui.pro/docs/components/silhouette-reveal), [Star Field](https://gooseui.pro/docs/components/star-field), [Story Player](https://gooseui.pro/docs/components/story-player), [Video Dialog](https://gooseui.pro/docs/components/video-dialog), [Video Hover Preview](https://gooseui.pro/docs/components/video-hover-preview), [Video Synced Steps](https://gooseui.pro/docs/components/video-synced-steps) |
| Feedback | [Alert](https://gooseui.pro/docs/components/alert), [Cookie Consent](https://gooseui.pro/docs/components/cookie-consent), [Empty](https://gooseui.pro/docs/components/empty), [Loading Overlay](https://gooseui.pro/docs/components/loading-overlay), [Marker](https://gooseui.pro/docs/components/marker), [Notification Prompt](https://gooseui.pro/docs/components/notification-prompt), [Paint Roller Loader](https://gooseui.pro/docs/components/paint-roller-loader), [Progress](https://gooseui.pro/docs/components/progress), [Progress Ring](https://gooseui.pro/docs/components/progress-ring), [Ripple Loader](https://gooseui.pro/docs/components/ripple-loader), [Skeleton](https://gooseui.pro/docs/components/skeleton), [Spinner](https://gooseui.pro/docs/components/spinner), [Step Progress](https://gooseui.pro/docs/components/step-progress), [Toast](https://gooseui.pro/docs/components/toast) |
| Navigation | [Breadcrumb](https://gooseui.pro/docs/components/breadcrumb), [Burger Button](https://gooseui.pro/docs/components/burger-button), [Language Switcher](https://gooseui.pro/docs/components/language-switcher), [Menubar](https://gooseui.pro/docs/components/menubar), [Pagination](https://gooseui.pro/docs/components/pagination), [Scroll To Top](https://gooseui.pro/docs/components/scroll-to-top), [ScrollSpy](https://gooseui.pro/docs/components/scroll-spy), [Table of Contents](https://gooseui.pro/docs/components/toc-scrollspy), [Tabs](https://gooseui.pro/docs/components/tabs) |
| Overlay | [Alert Dialog](https://gooseui.pro/docs/components/alert-dialog), [Cart Popover](https://gooseui.pro/docs/components/cart-popover), [Contact Popover](https://gooseui.pro/docs/components/contact-popover), [Context Menu](https://gooseui.pro/docs/components/context-menu), [Dialog](https://gooseui.pro/docs/components/dialog), [Drawer](https://gooseui.pro/docs/components/drawer), [Dropdown Menu](https://gooseui.pro/docs/components/dropdown-menu), [Hint](https://gooseui.pro/docs/components/hint), [Hover Card](https://gooseui.pro/docs/components/hover-card), [Morphing Dialog](https://gooseui.pro/docs/components/morphing-dialog), [Popover](https://gooseui.pro/docs/components/popover), [Responsive Hint](https://gooseui.pro/docs/components/responsive-hint), [Sheet](https://gooseui.pro/docs/components/sheet), [Tooltip](https://gooseui.pro/docs/components/tooltip) |
| Layout | [Adaptive Grid](https://gooseui.pro/docs/components/adaptive-grid), [Aspect Ratio](https://gooseui.pro/docs/components/aspect-ratio), [Card](https://gooseui.pro/docs/components/card), [Collapsible](https://gooseui.pro/docs/components/collapsible), [Fade Scroller](https://gooseui.pro/docs/components/fade-scroller), [Masonry Grid](https://gooseui.pro/docs/components/masonry-grid), [Message Scroller](https://gooseui.pro/docs/components/message-scroller), [Resizable](https://gooseui.pro/docs/components/resizable), [Scroll Container](https://gooseui.pro/docs/components/scroll-container), [Separator](https://gooseui.pro/docs/components/separator), [Sidebar](https://gooseui.pro/docs/components/sidebar) |
| Marketing | [Announcement Bar](https://gooseui.pro/docs/components/announcement-bar), [Category Hero](https://gooseui.pro/docs/components/category-hero), [GitHub Star Dialog](https://gooseui.pro/docs/components/github-star-dialog), [Marquee](https://gooseui.pro/docs/components/marquee), [Promo Banner](https://gooseui.pro/docs/components/promo-banner), [Scratch Card](https://gooseui.pro/docs/components/scratch-card), [Testimonial Rotator](https://gooseui.pro/docs/components/testimonial-rotator) |
| Utilities | [Add to Calendar](https://gooseui.pro/docs/components/add-to-calendar), [Copy Button](https://gooseui.pro/docs/components/copy-button), [Install Command](https://gooseui.pro/docs/components/install-command), [Share Buttons](https://gooseui.pro/docs/components/share-buttons), [Theme Customizer](https://gooseui.pro/docs/components/theme-customizer), [Theme Toggle](https://gooseui.pro/docs/components/theme-toggle) |

### Blocks

| Group | Items |
|-------|-------|
| Headers | [Capsule Header](https://gooseui.pro/docs/blocks/headers/header-capsule), [Centered Header](https://gooseui.pro/docs/blocks/headers/header-centered), [Docs Header](https://gooseui.pro/docs/blocks/headers/header-docs), [Floating Header](https://gooseui.pro/docs/blocks/headers/header-floating), [Mega Menu Header](https://gooseui.pro/docs/blocks/headers/header-mega-menu), [Morphing Header](https://gooseui.pro/docs/blocks/headers/header-morphing), [Two-Tier Header](https://gooseui.pro/docs/blocks/headers/header-two-tier) |
| Heroes | [Hero Centered](https://gooseui.pro/docs/blocks/hero/hero-centered), [Hero Cover](https://gooseui.pro/docs/blocks/hero/hero-cover), [Hero Signup](https://gooseui.pro/docs/blocks/hero/hero-signup), [Hero Wide](https://gooseui.pro/docs/blocks/hero/hero-wide) |
| Content | [FAQ Cards](https://gooseui.pro/docs/blocks/content/faq-cards), [FAQ Columns](https://gooseui.pro/docs/blocks/content/faq-columns), [FAQ Split](https://gooseui.pro/docs/blocks/content/faq-split), [Feature Bento](https://gooseui.pro/docs/blocks/content/feature-bento), [Feature List](https://gooseui.pro/docs/blocks/content/feature-list), [Feature Photo](https://gooseui.pro/docs/blocks/content/feature-photo), [Feature Split](https://gooseui.pro/docs/blocks/content/feature-split), [Feature Table](https://gooseui.pro/docs/blocks/content/feature-table), [Gallery Captions](https://gooseui.pro/docs/blocks/content/gallery-captions), [Gallery Strip](https://gooseui.pro/docs/blocks/content/gallery-strip), [Key Numbers](https://gooseui.pro/docs/blocks/content/key-numbers), [Numbers Beside](https://gooseui.pro/docs/blocks/content/numbers-beside), [Numbers Panel](https://gooseui.pro/docs/blocks/content/numbers-panel), [Photo Gallery](https://gooseui.pro/docs/blocks/content/photo-gallery), [Step Cards](https://gooseui.pro/docs/blocks/content/step-cards), [Step Timeline](https://gooseui.pro/docs/blocks/content/step-timeline), [Steps](https://gooseui.pro/docs/blocks/content/steps), [Story Panel](https://gooseui.pro/docs/blocks/content/story-panel), [Story Wide](https://gooseui.pro/docs/blocks/content/story-wide), [Story](https://gooseui.pro/docs/blocks/content/story) |
| Marketing | [CTA Bar](https://gooseui.pro/docs/blocks/marketing/cta-bar), [CTA Signup](https://gooseui.pro/docs/blocks/marketing/cta-signup), [Call to Action](https://gooseui.pro/docs/blocks/marketing/call-to-action), [Logo Grid](https://gooseui.pro/docs/blocks/marketing/logo-grid), [Logo Marquee](https://gooseui.pro/docs/blocks/marketing/logo-marquee), [Logo Row](https://gooseui.pro/docs/blocks/marketing/logo-row) |
| Pricing | [Plan Picker](https://gooseui.pro/docs/blocks/prices/plan-picker), [Plan Rows](https://gooseui.pro/docs/blocks/prices/plan-rows), [Plans](https://gooseui.pro/docs/blocks/prices/plans), [Price Cards](https://gooseui.pro/docs/blocks/prices/price-cards), [Price List](https://gooseui.pro/docs/blocks/prices/price-list), [Price Table](https://gooseui.pro/docs/blocks/prices/price-table) |
| Team | [Team Grid](https://gooseui.pro/docs/blocks/team/team-grid), [Team List](https://gooseui.pro/docs/blocks/team/team-list), [Team Portraits](https://gooseui.pro/docs/blocks/team/team-portraits) |
| Reviews | [Review Columns](https://gooseui.pro/docs/blocks/reviews/review-columns), [Review Slider](https://gooseui.pro/docs/blocks/reviews/review-slider), [Reviews Grid](https://gooseui.pro/docs/blocks/reviews/reviews-grid) |
| Contacts | [Contact Cards](https://gooseui.pro/docs/blocks/contacts/contact-cards), [Contact Form](https://gooseui.pro/docs/blocks/contacts/contact-form), [Contact Photo](https://gooseui.pro/docs/blocks/contacts/contact-photo), [Location List](https://gooseui.pro/docs/blocks/contacts/location-list), [Location Map](https://gooseui.pro/docs/blocks/contacts/location-map), [Locations](https://gooseui.pro/docs/blocks/contacts/locations) |
| Footers | [Footer Contacts](https://gooseui.pro/docs/blocks/footers/footer-contacts), [Footer Line](https://gooseui.pro/docs/blocks/footers/footer-line) |
| Web3 | [Tap Coin](https://gooseui.pro/docs/blocks/web3/tap-coin) |

### Effects

| Group | Items |
|-------|-------|
| Text | [Circular Text](https://gooseui.pro/docs/effects/circular-text), [Glitch Text](https://gooseui.pro/docs/effects/glitch-text), [Highlight Text](https://gooseui.pro/docs/effects/highlight-text), [Rotating Text](https://gooseui.pro/docs/effects/rotating-text) |
| Scroll | [Reveal on Scroll](https://gooseui.pro/docs/effects/reveal-on-scroll), [Scroll Word Reveal](https://gooseui.pro/docs/effects/scroll-word-reveal) |
| Decor | [Border Beam](https://gooseui.pro/docs/effects/border-beam), [Dashed Line](https://gooseui.pro/docs/effects/dashed-line), [Dither Background](https://gooseui.pro/docs/effects/dither-background), [Mesh Gradient](https://gooseui.pro/docs/effects/mesh-gradient) |
| Interaction | [Click Sparks](https://gooseui.pro/docs/effects/click-sparks), [Confetti](https://gooseui.pro/docs/effects/confetti), [Theme Transition](https://gooseui.pro/docs/effects/theme-transition) |

### Hooks

[useCopyToClipboard](https://gooseui.pro/docs/hooks/use-copy-to-clipboard), [useDeferredInteraction](https://gooseui.pro/docs/hooks/use-deferred-interaction), [useFileDrop](https://gooseui.pro/docs/hooks/use-file-drop), [useHorizontalWheel](https://gooseui.pro/docs/hooks/use-horizontal-wheel), [useKeyboardFit](https://gooseui.pro/docs/hooks/use-keyboard-fit), [useKeyboardLayout](https://gooseui.pro/docs/hooks/use-keyboard-layout), [useNearViewport](https://gooseui.pro/docs/hooks/use-near-viewport), [useNotificationPermission](https://gooseui.pro/docs/hooks/use-notification-permission), [useNow](https://gooseui.pro/docs/hooks/use-now), [useScrollSpy](https://gooseui.pro/docs/hooks/use-scroll-spy), [useScrollThreshold](https://gooseui.pro/docs/hooks/use-scroll-threshold), [useSoundEffects](https://gooseui.pro/docs/hooks/use-sound-effects)

Browse everything at [gooseui.pro/docs](https://gooseui.pro/docs).

## Development

```bash
pnpm install
pnpm dev               # docs site on localhost:3000
pnpm registry:build    # build public/r/*.json for the shadcn CLI
pnpm typecheck
pnpm lint              # biome
node scripts/measure-js.mjs   # client JS weight of every registry item
```

Registry sources live in `registry/gooseui/{ui,effects,hooks,lib,blocks}`, docs pages in `app/[locale]/(docs)/docs`.

Built with Next.js 16, React 19, Tailwind CSS v4, next-intl and Biome.

## Contributing

Bug reports and pull requests are welcome. For a new component, follow the checklist in [`CLAUDE.md`](https://github.com/gooselabs-x/gooseui/blob/main/CLAUDE.md): registry item, docs page in English and Russian, navigation entry and a card preview. Open an issue first if the change is large.

## License

[MIT](https://github.com/gooselabs-x/gooseui/blob/main/LICENSE)
