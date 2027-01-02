import drafts from "@/registry.drafts.json"
import decisions from "@/review/decisions.json"
/**
 * Unified documentation navigation configuration
 *
 * This is the SINGLE SOURCE OF TRUTH for all docs navigation:
 * - Sidebar navigation
 * - Breadcrumbs
 * - Site search
 *
 * When adding a new component/page, add it here and it will
 * automatically appear in all navigation elements.
 */

import type { LucideIcon } from "lucide-react"
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUp,
  Badge as BadgeIcon,
  BadgePercent,
  Bell,
  BellRing,
  Blend,
  Book,
  Calculator,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  ChartBarDecreasing,
  ChartGantt,
  ChartLine,
  CheckSquare,
  ChevronsRight,
  ChevronsUpDown,
  CircleCheckBig,
  CircleDashed,
  CircleDot,
  CircleHelp,
  CirclePlay,
  CircleUserRound,
  ClipboardCopy,
  ClipboardList,
  Clock,
  CloudUpload,
  Cookie,
  Copy,
  Disc3,
  Ellipsis,
  Eye,
  FileCode,
  FileInput,
  FormInput,
  GalleryHorizontal,
  GalleryHorizontalEnd,
  Gauge,
  GitCommitHorizontal,
  GitCommitVertical,
  GitCompareArrows,
  Globe,
  Grid3x3,
  GripVertical,
  Group,
  Hash,
  Highlighter,
  History,
  Inbox,
  Keyboard,
  Languages,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  ListCollapse,
  ListFilter,
  ListPlus,
  ListTodo,
  ListTree,
  ListVideo,
  LoaderCircle,
  Megaphone,
  Menu,
  MessageSquare,
  MessageSquareHeart,
  MessageSquareQuote,
  MessageSquareText,
  MonitorPlay,
  MousePointer,
  MousePointerClick,
  MoveHorizontal,
  Orbit,
  PaintRoller,
  Palette,
  PanelBottom,
  PanelLeft,
  PanelTop,
  PartyPopper,
  Percent,
  Phone,
  Radar,
  Ratio,
  RectangleEllipsis,
  RotateCw,
  Rows3,
  ScanEye,
  Scroll,
  ScrollText,
  Search,
  SeparatorHorizontal,
  Settings,
  Shapes,
  Share2,
  ShieldAlert,
  ShoppingCart,
  Signature,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  SplitSquareHorizontal,
  Square,
  SquareActivity,
  SquareMousePointer,
  Star,
  SunMoon,
  Table2,
  Tags,
  Terminal,
  TextCursorInput,
  TextSearch,
  Ticket,
  ToggleLeft,
  TriangleAlert,
  Type,
  Users,
  VenetianMask,
  Volume2,
  Zap,
  ZoomIn,
} from "lucide-react"
import { type Localized, pick } from "@/i18n/dict"
import { BLOCK_CATEGORIES } from "@/lib/config/blocks-categories"
import { PREVIEW } from "@/lib/config/features"

/** Group of nav items inside a section (sidebar subheadings, catalog sections) */
export interface NavGroup<Id extends string = string> {
  /** Stable id: used as category value and lowercased as anchor */
  id: Id
  title: Localized
}

/** Component groups in display order */
export const COMPONENT_GROUPS = [
  { id: "Inputs", title: { en: "Inputs", ru: "Ввод" } },
  { id: "Display", title: { en: "Display", ru: "Отображение" } },
  { id: "Data", title: { en: "Data", ru: "Данные" } },
  { id: "Media", title: { en: "Media", ru: "Медиа" } },
  { id: "Feedback", title: { en: "Feedback", ru: "Обратная связь" } },
  { id: "Navigation", title: { en: "Navigation", ru: "Навигация" } },
  { id: "Overlay", title: { en: "Overlay", ru: "Оверлеи" } },
  { id: "Layout", title: { en: "Layout", ru: "Раскладка" } },
  { id: "Marketing", title: { en: "Marketing", ru: "Маркетинг" } },
  { id: "Utilities", title: { en: "Utilities", ru: "Утилиты" } },
] as const satisfies readonly NavGroup[]

/** Effect groups in display order */
export const EFFECT_GROUPS = [
  { id: "Text", title: { en: "Text", ru: "Текст" } },
  { id: "Scroll", title: { en: "Scroll", ru: "Скролл" } },
  {
    id: "Decor",
    title: { en: "Backgrounds & Borders", ru: "Фоны и рамки" },
  },
  { id: "Interaction", title: { en: "Interaction", ru: "Интерактив" } },
] as const satisfies readonly NavGroup[]

export type ComponentGroupId = (typeof COMPONENT_GROUPS)[number]["id"]
export type EffectGroupId = (typeof EFFECT_GROUPS)[number]["id"]
export type NavCategory = ComponentGroupId | EffectGroupId | "Hooks"

/** Fallback group for items without a known category */
export const OTHER_GROUP: NavGroup<"Other"> = {
  id: "Other",
  title: { en: "Other", ru: "Другое" },
}

/** Anchor id for a group heading (#inputs, #decor) */
export function groupAnchor(id: string): string {
  return id.toLowerCase().replace(/\s+/g, "-")
}

export type ReviewStatus = "" | "accepted" | "revise" | "delete"

export interface NavItem {
  reviewStatus?: ReviewStatus
  /** URL slug (e.g., "carousel", "animated-timer") */
  slug: string
  /** Display title: component names are plain strings, pages are Localized */
  title: string | Localized
  /** Full href path */
  href: string
  /** Short description for component cards */
  description?: Localized
  /** Group id from COMPONENT_GROUPS / EFFECT_GROUPS */
  category?: NavCategory
  /** Lucide icon for sidebar display */
  icon?: LucideIcon
  /** Computed from LATEST_ITEMS, do not set by hand */
  isNew?: boolean
  /** Mark as draft (hidden in production) */
  isDraft?: boolean
  /** List this draft in the menu and the catalog on preview too */
  onPreview?: boolean
  /** Section still in development: the sidebar shows a reminder badge */
  inDevelopment?: boolean
  /** Mark as coming soon (shown but disabled) */
  isComingSoon?: boolean
  /** Search keywords */
  keywords?: string[]
}

export interface NavSection {
  /** Section title */
  title: Localized
  /** Section slug for breadcrumbs */
  slug: string
  /** Optional section href */
  href?: string
  /** Navigation items */
  items: NavItem[]
  /** If set, items are shown grouped by `category` in this order */
  groups?: readonly NavGroup[]
}

/**
 * Split items into groups in the given order. Empty groups are skipped,
 * items with an unknown category go to the trailing "Other" group.
 */
export function groupNavItems<T extends Pick<NavItem, "category">>(
  items: readonly T[],
  groups: readonly NavGroup[],
): { group: NavGroup; items: T[] }[] {
  const known = new Set<string>(groups.map((g) => g.id))
  const result = groups.map((group) => ({
    group: group as NavGroup,
    items: items.filter((item) => item.category === group.id),
  }))
  const other = items.filter(
    (item) => !item.category || !known.has(item.category),
  )
  if (other.length > 0) result.push({ group: OTHER_GROUP, items: other })
  return result.filter((entry) => entry.items.length > 0)
}

/**
 * Title of a nav item for the given locale (plain strings are returned as is)
 */
export function navTitle(item: NavItem, locale: string): string {
  return typeof item.title === "string" ? item.title : pick(item.title, locale)
}

/**
 * Sort navigation items:
 * 1. Regular items (alphabetically)
 * 2. Draft items (alphabetically)
 * 3. Coming soon items (alphabetically)
 */
function sortNavItems(items: NavItem[]): NavItem[] {
  return [...items].sort((a, b) => {
    // Coming soon always last
    if (a.isComingSoon !== b.isComingSoon) return a.isComingSoon ? 1 : -1
    // Drafts after regular
    if (a.isDraft !== b.isDraft) return a.isDraft ? 1 : -1
    // Alphabetically within groups
    return navTitle(a, "en").localeCompare(navTitle(b, "en"))
  })
}

/**
 * Raw navigation data (unsorted)
 */
const rawNavigation: NavSection[] = [
  {
    title: { en: "Getting Started", ru: "Начало работы" },
    slug: "getting-started",
    items: [
      {
        slug: "docs",
        title: { en: "Introduction", ru: "Введение" },
        href: "/docs",
        description: {
          en: "Get started with GooseUI components",
          ru: "Начните работу с компонентами GooseUI",
        },
        icon: Book,
        keywords: ["start", "getting started", "intro"],
      },
      {
        slug: "installation",
        title: { en: "Installation", ru: "Установка" },
        href: "/docs/installation",
        description: {
          en: "How to install and configure GooseUI",
          ru: "Как установить и настроить GooseUI",
        },
        icon: Settings,
        keywords: ["install", "setup", "npm", "pnpm"],
      },
      {
        slug: "starter",
        title: "Starter",
        href: "/docs/starter",
        description: {
          en: "Create a Next.js site with shared styles, components and browser checks for phones and desktops.",
          ru: "Соберите сайт на Next.js с готовыми стилями, компонентами и проверками на телефоне и компьютере.",
        },
        icon: Layers,
        keywords: ["gooseui", "starter", "стартер"],
      },
      {
        slug: "core",
        title: "Core",
        href: "/docs/core",
        description: {
          en: "Shared defaults for Next.js App Router projects. Each site keeps its own theme and content.",
          ru: "Общие правила для проектов на Next.js App Router. Внешний вид и содержимое каждого сайта остаются в приложении.",
        },
        icon: Settings,
        keywords: ["gooseui", "core", "обновить"],
      },
      {
        slug: "checks",
        title: "Checks",
        href: "/docs/checks",
        description: {
          en: "Check your site in Chromium at two viewport sizes and repeat the same checks in CI.",
          ru: "Проверьте сайт в Chromium на двух размерах экрана и повторяйте те же проверки в CI.",
        },
        icon: ListChecks,
        keywords: ["gooseui", "checks", "проверки"],
      },
      {
        slug: "ai-skills",
        title: "AI Skills",
        href: "/docs/ai-skills",
        description: {
          en: "Give Codex the GooseUI instructions for finding existing components and testing the result.",
          ru: "Подключите инструкции GooseUI к Codex, чтобы агент находил готовые компоненты и проверял результат.",
        },
        icon: Book,
        keywords: ["gooseui", "ai-skills", "навыки"],
      },
      {
        slug: "cli",
        title: "CLI",
        href: "/docs/cli",
        description: {
          en: "Create, update and test sites",
          ru: "Создавайте, обновляйте и проверяйте сайты",
        },
        icon: Terminal,
        keywords: ["command", "terminal", "shadcn"],
      },
      {
        slug: "html-vite",
        title: "HTML + Vite",
        href: "/docs/frameworks/html-vite",
        description: {
          en: "Add components to a plain HTML site",
          ru: "Компоненты на сайте из обычного HTML",
        },
        icon: FileCode,
        keywords: ["html", "vite", "vanilla", "tokens", "css", "без react"],
      },
    ],
  },
  {
    title: { en: "Components", ru: "Компоненты" },
    slug: "components",
    href: "/docs/components",
    groups: COMPONENT_GROUPS,
    items: [
      {
        slug: "hover-card",
        title: "Hover Card",
        href: "/docs/components/hover-card",
        description: {
          en: "Rich profile and link previews on hover and keyboard focus.",
          ru: "Карточки профилей и ссылок по наведению и фокусу.",
        },
        category: "Overlay",
        icon: CircleUserRound,
        keywords: [
          "hover",
          "preview",
          "profile",
          "link",
          "карточка",
          "профиль",
        ],
      },
      {
        slug: "attachment",
        title: "Attachment",
        href: "/docs/components/attachment",
        description: {
          en: "File and image cards with metadata, upload states, progress and actions.",
          ru: "Карточки файлов и изображений с метаданными, прогрессом и действиями.",
        },
        category: "Media",
        icon: FileInput,
        keywords: ["attachment", "file", "image", "upload", "вложение", "файл"],
      },
      {
        slug: "bubble",
        title: "Bubble",
        href: "/docs/components/bubble",
        description: {
          en: "Message surfaces with alignment, groups and reactions.",
          ru: "Поверхности сообщений с выравниванием, группировкой и реакциями.",
        },
        category: "Display",
        icon: MessageSquare,
        keywords: ["bubble", "chat", "reaction", "message", "чат", "реакции"],
      },
      {
        slug: "message",
        title: "Message",
        href: "/docs/components/message",
        description: {
          en: "Conversation messages with author, avatar, content and actions.",
          ru: "Сообщения переписки с автором, аватаром, содержимым и действиями.",
        },
        category: "Display",
        icon: MessageSquareQuote,
        keywords: ["message", "chat", "author", "avatar", "сообщение", "чат"],
      },
      {
        slug: "marker",
        title: "Marker",
        href: "/docs/components/marker",
        description: {
          en: "Inline conversation statuses, notes and labeled separators.",
          ru: "Статусы, заметки и подписанные разделители в переписке.",
        },
        category: "Feedback",
        icon: GitCommitHorizontal,
        keywords: [
          "marker",
          "status",
          "note",
          "separator",
          "статус",
          "разделитель",
        ],
      },
      {
        slug: "trace",
        title: "Trace",
        href: "/docs/components/trace",
        description: {
          en: "Expandable action logs with status, descriptions and output.",
          ru: "Раскрывающийся журнал действий со статусом, описанием и результатом.",
        },
        category: "Data",
        icon: ListTree,
        keywords: ["trace", "agent", "tool", "log", "журнал", "агент"],
      },
      {
        slug: "message-scroller",
        title: "Message Scroller",
        href: "/docs/components/message-scroller",
        description: {
          en: "Conversation scrolling that follows new messages and preserves reading position.",
          ru: "Прокрутка переписки со следованием за ответом и сохранением позиции чтения.",
        },
        category: "Layout",
        icon: ScrollText,
        keywords: [
          "message",
          "scroll",
          "chat",
          "stream",
          "история",
          "прокрутка",
        ],
      },
      {
        slug: "questionnaire",
        title: "Questionnaire",
        href: "/docs/components/questionnaire",
        description: {
          en: "Multi-step questionnaires with choices, freeform answers, validation and async submission.",
          ru: "Пошаговые опросы с выбором, свободным ответом, валидацией и отправкой.",
        },
        category: "Inputs",
        icon: ListChecks,
        keywords: [
          "questionnaire",
          "survey",
          "questions",
          "form",
          "опрос",
          "анкета",
        ],
      },
      {
        slug: "code-block",
        title: "Code Block",
        href: "/docs/components/code-block",
        description: {
          en: "Safe code and output display with line numbers, diffs, highlighting and copy.",
          ru: "Безопасный вывод кода с номерами строк, diff, подсветкой и копированием.",
        },
        category: "Display",
        icon: Terminal,
        keywords: ["code", "diff", "terminal", "copy", "код", "копирование"],
      },
      {
        slug: "tooltip",
        title: "Tooltip",
        href: "/docs/components/tooltip",
        description: {
          en: "Contextual hints on hover and focus",
          ru: "Контекстные подсказки при наведении и фокусе",
        },
        category: "Overlay",
        icon: MessageSquare,
        keywords: ["tooltip", "hint", "popover", "подсказка"],
      },
      {
        slug: "hint",
        title: "Hint",
        href: "/docs/components/hint",
        description: {
          en: "Tiny native hint on hover and focus, a styled title",
          ru: "Крошечная нативная подсказка при наведении и фокусе, title со стилем",
        },
        category: "Overlay",
        icon: MessageSquare,
        keywords: ["hint", "title", "tooltip", "interestfor", "popover"],
      },
      {
        slug: "dropdown-menu",
        title: "Dropdown Menu",
        href: "/docs/components/dropdown-menu",
        description: {
          en: "Accessible menu of actions",
          ru: "Доступное меню действий",
        },
        category: "Overlay",
        icon: Menu,
        keywords: ["dropdown", "menu", "actions"],
      },
      {
        slug: "language-switcher",
        title: "Language Switcher",
        href: "/docs/components/language-switcher",
        description: {
          en: "Language dropdown with links that work without JavaScript",
          ru: "Выбор языка со ссылками, которые работают без JavaScript",
        },
        category: "Navigation",
        icon: Languages,
        keywords: ["language", "locale", "i18n", "translate", "switcher"],
      },
      // A
      {
        slug: "3d-decorations",
        title: "3D Decorations",
        description: {
          en: "Ten looping transparent illustrations with ink outlines and a still frame for reduced motion.",
          ru: "Десять зацикленных иллюстраций с чёрным контуром на прозрачном фоне. При ограничении движения виден статичный кадр.",
        },
        href: "/docs/components/3d-decorations",
        category: "Media",
        keywords: [
          "3d",
          "shape",
          "spiral",
          "category",
          "hero",
          "animation",
          "спираль",
        ],
        icon: Shapes,
      },
      {
        slug: "adaptive-grid",
        title: "Adaptive Grid",
        href: "/docs/components/adaptive-grid",
        description: {
          en: "Grid that adapts with Container Queries + :has()",
          ru: "Сетка, которая подстраивается через Container Queries и :has()",
        },
        category: "Layout",
        icon: LayoutGrid,
        keywords: ["grid", "container", "queries", "adaptive"],
      },
      {
        slug: "animated-timer",
        title: "Animated Timer",
        href: "/docs/components/animated-timer",
        description: {
          en: "Countdown timer with flip animation",
          ru: "Таймер обратного отсчёта с flip-анимацией",
        },
        category: "Display",
        icon: Clock,
        keywords: ["countdown", "timer", "flip", "animation"],
      },
      {
        slug: "announcement-bar",
        title: "Announcement Bar",
        href: "/docs/components/announcement-bar",
        description: {
          en: "A strip above the header for news, sales and service notes",
          ru: "Полоса над хедером для новостей, скидок и служебных сообщений",
        },
        category: "Marketing",
        icon: PanelTop,
        keywords: [
          "announcement",
          "banner",
          "top bar",
          "notice",
          "countdown",
          "sale",
          "promo",
          "полоса",
          "объявление",
          "баннер",
        ],
      },
      {
        slug: "separator",
        title: "Separator",
        href: "/docs/components/separator",
        description: {
          en: "A semantic or decorative divider",
          ru: "Смысловой или декоративный разделитель",
        },
        category: "Layout",
        icon: LayoutGrid,
        keywords: ["separator", "divider", "line"],
      },
      {
        slug: "kbd",
        title: "Kbd",
        href: "/docs/components/kbd",
        description: {
          en: "Kbd displays a keyboard key or shortcut. It uses the native kbd element for semantic markup. Combine keys in a group to show shortcuts. It works without JavaScript.",
          ru: "Kbd показывает клавишу или сочетание клавиш. Компонент использует семантический элемент kbd. Объединяйте клавиши в группы для отображения сочетаний. Компонент работает без JavaScript.",
        },
        category: "Display",
        icon: LayoutGrid,
        keywords: ["kbd"],
      },
      {
        slug: "skeleton",
        title: "Skeleton",
        href: "/docs/components/skeleton",
        description: {
          en: "Loading placeholders in plain CSS: pulse, shimmer and wave animations, ready-made shapes, a group with one shared shimmer and a fade-in for real content. No JavaScript, still with reduced motion.",
          ru: "Заглушки загрузки на чистом CSS: анимации pulse, shimmer и wave, готовые формы, группа с общим бликом и плавное появление контента. Без JavaScript, при reduced motion стоят на месте.",
        },
        category: "Feedback",
        icon: LayoutGrid,
        keywords: [
          "skeleton",
          "loading",
          "placeholder",
          "shimmer",
          "skeleton loader",
          "загрузка",
          "заглушка",
        ],
      },
      {
        slug: "breadcrumb",
        title: "Breadcrumb",
        href: "/docs/components/breadcrumb",
        description: {
          en: "Breadcrumb trail with CSS-drawn separators (chevron, slash, dot, arrow), a pill variant, an animated underline and a horizontally scrollable list with faded edges. No JavaScript.",
          ru: "Хлебные крошки: разделители на CSS (chevron, slash, dot, arrow), вариант pill, выезжающее подчёркивание и горизонтально прокручиваемый список с затухающими краями. Без JavaScript.",
        },
        category: "Navigation",
        icon: LayoutGrid,
        keywords: [
          "breadcrumb",
          "breadcrumbs",
          "path",
          "navigation",
          "pill",
          "separator",
          "хлебные крошки",
        ],
      },
      {
        slug: "toggle",
        title: "Toggle",
        href: "/docs/components/toggle",
        description: {
          en: "Toggle is a two-state button. It exposes its state through aria-pressed. Use it for settings that can be switched on and off. It supports controlled and uncontrolled state.",
          ru: "Toggle — кнопка с двумя состояниями. Она сообщает состояние через aria-pressed. Используйте её для включения и выключения параметров. Поддерживаются управляемый и неуправляемый режимы.",
        },
        category: "Inputs",
        icon: LayoutGrid,
        keywords: ["toggle"],
      },
      {
        slug: "toggle-group",
        title: "Toggle Group",
        href: "/docs/components/toggle-group",
        description: {
          en: "Toggle Group lets users choose one option from a set. It uses native radio inputs for keyboard interaction. The selected option can be controlled by the parent. Each option can contain text or an icon.",
          ru: "Toggle Group позволяет выбрать один вариант из набора. Для работы с клавиатурой используются нативные радиокнопки. Родитель может управлять выбранным значением. Варианты могут содержать текст или значок.",
        },
        category: "Inputs",
        icon: LayoutGrid,
        keywords: ["toggle-group"],
      },
      {
        slug: "collapsible",
        title: "Collapsible",
        href: "/docs/components/collapsible",
        description: {
          en: 'Collapsible shows and hides a block of content when its trigger is clicked. Keep the state inside with defaultOpen or control it from outside with open and onOpenChange. Height animates through interpolate-size, and the closed panel gets hidden="until-found", so in-page search opens it on its own. The trigger accepts asChild and sets aria-expanded and aria-controls for you.',
          ru: 'Collapsible скрывает и показывает блок содержимого по клику на триггер. Состояние можно держать внутри через defaultOpen или управлять снаружи через open и onOpenChange. Высота плавно анимируется через interpolate-size, а закрытая панель получает hidden="until-found", поэтому поиск по странице раскрывает её сам. Триггер принимает asChild и подставляет атрибуты aria-expanded и aria-controls.',
        },
        category: "Layout",
        icon: ChevronsUpDown,
        keywords: [
          "collapsible",
          "accordion",
          "disclosure",
          "expand",
          "collapse",
          "сворачиваемый",
          "раскрывающийся",
        ],
      },
      {
        slug: "theme-toggle",
        title: "Theme Toggle",
        href: "/docs/components/theme-toggle",
        description: {
          en: "Theme Toggle is a button that switches between light and dark themes with a sun and moon animation. The component knows nothing about a theme provider: it takes the current theme in theme and reports a change through onThemeChange. That lets you wire it to next-themes or any store of your own. It is built on Button, the icon size comes from the size prop, and the animation turns off under prefers-reduced-motion.",
          ru: "Theme Toggle - кнопка переключения светлой и тёмной темы с анимацией солнца и луны. Компонент ничего не знает о провайдере тем: текущую тему он получает в theme, а смену отдаёт в onThemeChange. Поэтому его можно подключить к next-themes или к любому своему хранилищу. Кнопка построена на Button, размер иконки задаётся пропом size, анимация отключается при prefers-reduced-motion.",
        },
        category: "Utilities",
        icon: SunMoon,
        keywords: [
          "theme",
          "dark mode",
          "light mode",
          "toggle",
          "view transitions",
          "theme transition",
          "переключатель темы",
          "тёмная тема",
        ],
      },
      {
        slug: "tabs",
        title: "Tabs",
        href: "/docs/components/tabs",
        description: {
          en: "Tabs organize related content into selectable panels. Native radio inputs handle selection and keyboard navigation. Use a controlled value when other interface elements need the selected tab. Each panel displays content for its corresponding option.",
          ru: "Tabs организуют связанное содержимое в переключаемые панели. Нативные радиокнопки отвечают за выбор и управление с клавиатуры. Управляемое значение удобно, когда выбранная вкладка нужна другим элементам интерфейса. Каждой вкладке соответствует своя панель.",
        },
        category: "Navigation",
        icon: LayoutGrid,
        keywords: ["tabs", "вкладки", "табы"],
      },
      {
        slug: "dialog",
        title: "Dialog",
        href: "/docs/components/dialog",
        description: {
          en: "An accessible native modal dialog.",
          ru: "Доступное модальное окно на нативном dialog.",
        },
        category: "Overlay",
        icon: LayoutGrid,
        keywords: ["dialog", "modal"],
      },
      {
        slug: "sheet",
        title: "Sheet",
        href: "/docs/components/sheet",
        description: {
          en: "An accessible panel that opens from a screen edge.",
          ru: "Доступная панель, открывающаяся от края экрана.",
        },
        category: "Overlay",
        icon: LayoutGrid,
        keywords: ["sheet", "drawer", "panel"],
      },
      // B
      {
        slug: "badge",
        title: "Badge",
        href: "/docs/components/badge",
        description: {
          en: "Small status indicator with variants",
          ru: "Небольшой индикатор статуса с вариантами",
        },
        category: "Display",
        icon: BadgeIcon,
        keywords: [
          "badge",
          "tag",
          "label",
          "status",
          "chip",
          "бейдж",
          "плашка",
          "метка",
          "статус",
          "состояние",
          "state",
        ],
      },
      {
        slug: "baseline-status",
        title: "Baseline Status",
        href: "/docs/components/baseline-status",
        description: {
          en: "Display browser support status",
          ru: "Показывает статус поддержки в браузерах",
        },
        category: "Display",
        icon: Globe,
        keywords: ["browser", "support", "compatibility", "baseline"],
      },
      {
        slug: "button",
        title: "Button",
        href: "/docs/components/button",
        description: {
          en: "Button with various variants and sizes",
          ru: "Кнопка с разными вариантами и размерами",
        },
        category: "Inputs",
        icon: MousePointer,
        keywords: ["click", "action", "submit"],
      },
      // C
      {
        slug: "category-hero",
        title: "Category Hero",
        description: {
          en: "Choose a category to change the title, description, color and artwork without moving the controls.",
          ru: "Выберите раздел, чтобы сменить заголовок, описание, цвет и иллюстрацию. Кнопки остаются на месте.",
        },
        href: "/docs/components/category-hero",
        category: "Marketing",
        keywords: [
          "3d",
          "shape",
          "spiral",
          "category",
          "hero",
          "animation",
          "спираль",
        ],
        icon: Shapes,
      },
      {
        slug: "auth-panel",
        title: "Auth Panel",
        href: "/docs/components/auth-panel",
        description: {
          en: "Sign in, register or recover an account on a page or in a dialog",
          ru: "Вход, регистрация и восстановление доступа на странице или в диалоге",
        },
        category: "Layout",
        icon: CircleUserRound,
        keywords: [
          "login",
          "sign up",
          "registration",
          "auth",
          "вход",
          "регистрация",
          "пароль",
        ],
      },
      {
        slug: "card",
        title: "Card",
        href: "/docs/components/card",
        description: {
          en: "Container for grouping content",
          ru: "Контейнер для группировки контента",
        },
        category: "Layout",
        icon: Square,
        keywords: ["container", "box", "wrapper"],
      },
      {
        slug: "carousel",
        title: "Carousel",
        href: "/docs/components/carousel",
        description: {
          en: "Carousel on scroll-snap with dots, thumbnails and auto-play",
          ru: "Карусель на scroll-snap с точками, миниатюрами и автопрокруткой",
        },
        category: "Media",
        icon: GalleryHorizontal,
        keywords: ["slider", "gallery", "thumbnails", "images", "swipe"],
      },
      {
        slug: "checkbox",
        title: "Checkbox",
        href: "/docs/components/checkbox",
        description: {
          en: "Checkbox input with label support",
          ru: "Чекбокс с поддержкой подписи",
        },
        category: "Inputs",
        icon: CheckSquare,
        keywords: ["check", "toggle", "form", "input"],
      },
      {
        slug: "radio",
        title: "Radio",
        href: "/docs/components/radio",
        description: {
          en: "Native radio input for a single choice",
          ru: "Нативная радиокнопка для выбора одного варианта",
        },
        category: "Inputs",
        icon: CircleDot,
        keywords: ["radio", "choice", "form", "input"],
      },
      // D
      {
        slug: "device-frame",
        title: "Device Frame",
        href: "/docs/components/device-frame",
        description: {
          en: "3D phone mockup in CSS, classic or foldable: any content on the screen, tilt, drag and finishes",
          ru: "Объёмный мокап телефона на CSS, обычного или складного: любой контент на экране, наклон, вращение и отделки",
        },
        category: "Display",
        icon: Smartphone,
        keywords: [
          "device",
          "phone",
          "mockup",
          "iphone",
          "frame",
          "3d",
          "screenshot",
          "mobile",
          "tilt",
          "foldable",
          "fold",
          "flip",
          "телефон",
          "мокап",
          "складной",
          "раскладушка",
        ],
      },
      {
        slug: "digital-clock",
        title: "Digital Clock",
        href: "/docs/components/digital-clock",
        description: {
          en: "LED-style digital clock display",
          ru: "Цифровые часы в стиле LED-дисплея",
        },
        category: "Display",
        icon: Clock,
        keywords: ["time", "clock", "led", "display"],
      },
      // G
      {
        slug: "github-star-dialog",
        title: "GitHub Star Dialog",
        href: "/docs/components/github-star-dialog",
        description: {
          en: "Modal asking to star the repository, with a goal progress bar",
          ru: "Модалка с просьбой поставить звезду репозиторию и прогресс-баром цели",
        },
        category: "Marketing",
        icon: MessageSquareHeart,
        isDraft: true,
        keywords: [
          "github",
          "stars",
          "modal",
          "open source",
          "goal",
          "progress",
        ],
      },
      // I
      {
        slug: "infinite-grid",
        title: "Infinite Grid",
        description: {
          en: "Drag a grid of pictures or cards in any direction. The items repeat, so the grid has no edge.",
          ru: "Сетка картинок или карточек, которую можно тянуть в любую сторону. Элементы повторяются, поэтому края у неё нет.",
        },
        href: "/docs/components/infinite-grid",
        category: "Media",
        keywords: [
          "canvas",
          "drag",
          "pan",
          "gallery",
          "endless",
          "3d",
          "сетка",
          "бесконечная",
        ],
        icon: Grid3x3,
      },
      {
        slug: "input",
        title: "Input",
        href: "/docs/components/input",
        description: {
          en: "Text input field component",
          ru: "Текстовое поле ввода",
        },
        category: "Inputs",
        icon: FormInput,
        keywords: ["text", "field", "form", "input"],
      },
      // M
      {
        slug: "morphing-dialog",
        title: "Morphing Dialog",
        href: "/docs/components/morphing-dialog",
        description: {
          en: "Dialog with View Transitions API animation",
          ru: "Диалог с анимацией на View Transitions API",
        },
        category: "Overlay",
        icon: Layers,
        keywords: ["modal", "popup", "view transitions", "animation"],
      },
      // P
      {
        slug: "promo-banner",
        title: "Promo Banner",
        href: "/docs/components/promo-banner",
        description: {
          en: "Floating promotional banner with marquee",
          ru: "Плавающий промо-баннер с бегущей строкой",
        },
        category: "Marketing",
        icon: Megaphone,
        keywords: ["marketing", "popup", "sale", "campaign", "promotion"],
      },
      // S
      {
        slug: "scratch-card",
        title: "Scratch Card",
        href: "/docs/components/scratch-card",
        description: {
          en: "Content under an erasable scratch-off canvas layer",
          ru: "Контент под стираемым защитным слоем на canvas",
        },
        category: "Marketing",
        icon: Ticket,
        keywords: [
          "scratch",
          "coupon",
          "lottery",
          "reveal",
          "promo",
          "canvas",
          "ticket",
        ],
      },
      {
        slug: "scroll-progress",
        title: "Scroll Progress",
        href: "/docs/components/scroll-progress",
        description: {
          en: "Scroll progress bar for the page or any container, pure CSS",
          ru: "Полоса прогресса прокрутки страницы или любого контейнера на чистом CSS",
        },
        category: "Display",
        icon: Gauge,
        isDraft: true,
        keywords: ["scroll", "progress", "animation", "timeline"],
      },
      {
        slug: "search-panel",
        title: "Search Panel",
        href: "/docs/components/search-panel",
        description: {
          en: "Search with live results, filters, and quick commands",
          ru: "Поиск с результатами на лету, фильтрами и быстрыми командами",
        },
        category: "Inputs",
        icon: Search,
        keywords: [
          "search",
          "command",
          "palette",
          "instant",
          "federated",
          "cmdk",
        ],
      },
      {
        slug: "scroll-to-top",
        title: "Scroll To Top",
        href: "/docs/components/scroll-to-top",
        description: {
          en: "Floating scroll-to-top button with multiple variants",
          ru: "Плавающая кнопка «наверх» с несколькими вариантами",
        },
        category: "Navigation",
        icon: ArrowUp,
        keywords: ["scroll", "top", "button", "navigation", "back"],
      },
      {
        slug: "slide-to-confirm",
        title: "Slide to Confirm",
        href: "/docs/components/slide-to-confirm",
        description: {
          en: "Button that runs an action only after the handle is slid to the end",
          ru: "Кнопка, которая срабатывает, только когда ползунок дотянули до конца",
        },
        category: "Inputs",
        icon: ChevronsRight,
        keywords: [
          "slide",
          "swipe",
          "confirm",
          "slider",
          "button",
          "unlock",
          "payment",
        ],
      },
      {
        slug: "sliding-number",
        title: "Sliding Number",
        href: "/docs/components/sliding-number",
        description: {
          en: "Animated number display with sliding transitions",
          ru: "Анимированное число со скользящими переходами",
        },
        category: "Data",
        isDraft: true,
        keywords: ["number", "counter", "animation", "stats", "price"],
      },
      // T
      {
        slug: "theme-customizer",
        title: "Theme Customizer",
        href: "/docs/components/theme-customizer",
        description: {
          en: "Floating theme and color picker",
          ru: "Плавающий переключатель темы и цвета",
        },
        category: "Utilities",
        icon: Palette,
        keywords: ["theme", "color", "dark mode", "customizer"],
      },
      {
        slug: "typography",
        title: "Typography",
        href: "/docs/components/typography",
        description: {
          en: "Text styles and formatting",
          ru: "Стили и форматирование текста",
        },
        category: "Display",
        icon: Type,
        keywords: ["text", "heading", "paragraph", "font"],
      },
      // Draft components (alphabetically sorted)
      {
        slug: "scroll-container",
        title: "Scroll Container",
        href: "/docs/components/scroll-container",
        description: {
          en: "Container with custom styled scrollbar",
          ru: "Контейнер с кастомным скроллбаром",
        },
        category: "Layout",
        icon: Scroll,
        isDraft: true,
        keywords: ["scroll", "scrollbar", "container", "custom"],
      },
      {
        slug: "stacking-cards",
        title: "Stacking Cards",
        href: "/docs/components/stacking-cards",
        description: {
          en: "Cards that stack on scroll",
          ru: "Карточки, которые складываются стопкой при скролле",
        },
        category: "Display",
        icon: Layers,
        isDraft: true,
        keywords: ["cards", "stack", "sticky", "scroll"],
      },
      {
        slug: "cart-popover",
        title: "Cart Popover",
        href: "/docs/components/cart-popover",
        description: {
          en: "Cart button for a header with an item counter that opens the cart right there",
          ru: "Кнопка корзины для шапки со счётчиком товаров, которая открывает корзину на месте",
        },
        category: "Overlay",
        icon: ShoppingCart,
        keywords: [
          "cart",
          "shop",
          "basket",
          "checkout",
          "header",
          "counter",
          "mini cart",
          "корзина",
          "магазин",
          "шапка",
        ],
      },
      {
        slug: "popover",
        title: "Popover",
        href: "/docs/components/popover",
        description: {
          en: "Rich content next to a trigger, on the native Popover API",
          ru: "Содержимое рядом с триггером на нативном Popover API",
        },
        category: "Overlay",
        icon: SquareMousePointer,
        keywords: [
          "popover",
          "popup",
          "floating",
          "anchor",
          "anchor positioning",
          "popovertarget",
          "light dismiss",
          "overlay",
        ],
      },
      {
        slug: "avatar",
        title: "Avatar",
        href: "/docs/components/avatar",
        description: {
          en: "User image with a fallback while it loads or when it fails",
          ru: "Фото пользователя с запасным вариантом, пока оно грузится или если не загрузилось",
        },
        category: "Display",
        icon: CircleUserRound,
        keywords: [
          "avatar",
          "profile",
          "user",
          "image",
          "initials",
          "fallback",
          "photo",
        ],
      },
      {
        slug: "table",
        title: "Table",
        href: "/docs/components/table",
        description: {
          en: "Plain table markup: header, body, footer and caption",
          ru: "Простая разметка таблицы: шапка, тело, итог и подпись",
        },
        category: "Data",
        icon: Table2,
        keywords: [
          "table",
          "grid",
          "rows",
          "columns",
          "thead",
          "tbody",
          "list",
          "таблица",
          "реестр",
        ],
      },
      {
        slug: "progress",
        title: "Progress",
        href: "/docs/components/progress",
        description: {
          en: "Linear progress bar with an indeterminate state",
          ru: "Линейный индикатор прогресса с неопределённым состоянием",
        },
        category: "Feedback",
        icon: Percent,
        keywords: [
          "progress",
          "progressbar",
          "bar",
          "loading",
          "upload",
          "indeterminate",
          "percent",
          "прогресс",
          "полоса",
          "лимит",
          "квота",
          "остаток",
          "расход",
          "quota",
          "limit",
          "usage",
        ],
      },
      {
        slug: "spinner",
        title: "Spinner",
        href: "/docs/components/spinner",
        description: {
          en: "Small loading indicator with text for screen readers",
          ru: "Небольшой индикатор загрузки с текстом для скринридеров",
        },
        category: "Feedback",
        icon: LoaderCircle,
        keywords: ["spinner", "loader", "loading", "busy", "pending", "status"],
      },
      {
        slug: "loading-overlay",
        title: "Loading Overlay",
        href: "/docs/components/loading-overlay",
        description: {
          en: "Blocking overlay with a loader over a block or the whole page, no JavaScript",
          ru: "Блокирующий оверлей с лоадером поверх блока или всей страницы, без JavaScript",
        },
        category: "Feedback",
        icon: Layers,
        keywords: [
          "loading",
          "loader",
          "overlay",
          "busy",
          "pending",
          "blocking",
          "spinner",
          "backdrop",
          "fullscreen",
          "загрузка",
          "оверлей",
          "лоадер",
          "блокировка",
        ],
      },
      {
        slug: "field",
        title: "Field",
        href: "/docs/components/field",
        description: {
          en: "Label, control, hint and error in one block",
          ru: "Подпись, поле, подсказка и ошибка одним блоком",
        },
        category: "Inputs",
        icon: TextCursorInput,
        keywords: [
          "field",
          "form field",
          "label",
          "error",
          "validation",
          "user-invalid",
          "hint",
          "поле",
          "ошибка",
          "подпись",
        ],
      },
      {
        slug: "form",
        title: "Form",
        href: "/docs/components/form",
        description: {
          en: "Form with inline field errors and focus on the first invalid control",
          ru: "Форма с ошибками под полями и фокусом на первом неверно заполненном поле",
        },
        category: "Inputs",
        icon: ClipboardList,
        keywords: [
          "form",
          "validation",
          "native validation",
          "required",
          "pattern",
          "submit",
          "react-hook-form",
          "форма",
          "валидация",
        ],
      },
      {
        slug: "input-group",
        title: "Input Group",
        href: "/docs/components/input-group",
        description: {
          en: "Input with a prefix or suffix: icon, text or button",
          ru: "Поле с префиксом или суффиксом: иконка, текст или кнопка",
        },
        category: "Inputs",
        icon: RectangleEllipsis,
        keywords: [
          "input group",
          "prefix",
          "suffix",
          "addon",
          "adornment",
          "input with icon",
          "focus-within",
          "префикс",
          "суффикс",
          "поле с иконкой",
        ],
      },
      {
        slug: "split-button",
        title: "Split Button",
        href: "/docs/components/split-button",
        description: {
          en: "A primary action joined to a keyboard-accessible menu of alternatives.",
          ru: "Основное действие и меню альтернатив в одной группе кнопок.",
        },
        category: "Inputs",
        icon: Group,
        keywords: ["split-button", "split button"],
      },
      {
        slug: "weekly-hours",
        title: "Weekly Hours",
        href: "/docs/components/weekly-hours",
        description: {
          en: "A weekly hours editor with day switches and themed time pickers.",
          ru: "Редактор часов работы с переключателями дней и выбором времени в теме интерфейса.",
        },
        category: "Inputs",
        icon: CalendarDays,
        keywords: ["weekly-hours", "weekly hours"],
      },
      {
        slug: "dynamic-grid-gallery",
        title: "Dynamic Grid Gallery",
        href: "/docs/components/dynamic-grid-gallery",
        description: {
          en: "A CSS photo gallery with one or two rows and expanding tiles.",
          ru: "Фотогалерея на CSS с одной или двумя строками и увеличивающимися плитками.",
        },
        category: "Media",
        icon: LayoutGrid,
        keywords: ["dynamic-grid-gallery", "dynamic grid gallery"],
      },
      {
        slug: "button-group",
        title: "Button Group",
        href: "/docs/components/button-group",
        description: {
          en: "Buttons joined into one segmented control",
          ru: "Кнопки, объединённые в один сегментный контрол",
        },
        category: "Inputs",
        icon: Group,
        keywords: [
          "button group",
          "segmented control",
          "toggle group",
          "toolbar",
          "группа кнопок",
          "сегмент",
        ],
      },
      {
        slug: "pagination",
        title: "Pagination",
        href: "/docs/components/pagination",
        description: {
          en: "Page links with ellipsis and previous/next",
          ru: "Ссылки на страницы с многоточием и кнопками назад/вперёд",
        },
        category: "Navigation",
        icon: Ellipsis,
        keywords: [
          "pagination",
          "pager",
          "pages",
          "paging",
          "пагинация",
          "страницы",
          "постраничная навигация",
        ],
      },
      {
        slug: "item",
        title: "Item",
        href: "/docs/components/item",
        description: {
          en: "List row with media, title, description and actions",
          ru: "Строка списка с медиа, заголовком, описанием и действиями",
        },
        category: "Display",
        icon: Rows3,
        keywords: [
          "item",
          "list item",
          "row",
          "list",
          "settings row",
          "строка списка",
          "элемент списка",
        ],
      },
      {
        slug: "alert-dialog",
        title: "Alert Dialog",
        href: "/docs/components/alert-dialog",
        description: {
          en: "Confirmation dialog on a native dialog element with role alertdialog",
          ru: "Диалог подтверждения на нативном dialog с ролью alertdialog",
        },
        category: "Overlay",
        icon: ShieldAlert,
        keywords: [
          "alert dialog",
          "confirm",
          "confirmation",
          "modal",
          "alertdialog",
          "dialog",
          "подтверждение",
          "диалог",
          "модальное окно",
        ],
      },
      {
        slug: "drawer",
        title: "Drawer",
        href: "/docs/components/drawer",
        description: {
          en: "Bottom sheet on a native dialog element, closed with a swipe down",
          ru: "Нижняя панель на нативном dialog, закрывается свайпом вниз",
        },
        category: "Overlay",
        icon: PanelBottom,
        keywords: [
          "drawer",
          "bottom sheet",
          "sheet",
          "swipe",
          "mobile",
          "dialog",
          "панель",
          "шторка",
          "свайп",
          "модальное окно",
        ],
      },
      {
        slug: "empty",
        title: "Empty",
        href: "/docs/components/empty",
        description: {
          en: "Empty state with an icon, a title, a description and actions",
          ru: "Пустое состояние с иконкой, заголовком, описанием и действиями",
        },
        category: "Feedback",
        icon: Inbox,
        keywords: [
          "empty",
          "empty state",
          "placeholder",
          "no data",
          "zero state",
          "пусто",
          "пустое состояние",
          "нет данных",
        ],
      },
      {
        slug: "menubar",
        title: "Menubar",
        href: "/docs/components/menubar",
        description: {
          en: "A horizontal menu bar (File, Edit, View) built from native popovers",
          ru: "Горизонтальная панель меню (File, Edit, View) на нативных popover",
        },
        category: "Navigation",
        icon: PanelTop,
        keywords: [
          "menubar",
          "menu bar",
          "menu",
          "file edit view",
          "navigation",
          "popover",
          "меню",
          "панель меню",
        ],
      },
      {
        slug: "sidebar",
        title: "Sidebar",
        href: "/docs/components/sidebar",
        description: {
          en: "A collapsible sidebar with foldable groups, no JavaScript: details, a checkbox and :has()",
          ru: "Сворачиваемая боковая панель со складными группами без JavaScript: details, чекбокс и :has()",
        },
        category: "Layout",
        icon: PanelLeft,
        keywords: [
          "sidebar",
          "side panel",
          "drawer",
          "navigation",
          "collapsible",
          "off-canvas",
          "боковая панель",
          "сайдбар",
          "меню",
          "dashboard",
          "дашборд",
        ],
      },
      {
        slug: "resizable",
        title: "Resizable",
        href: "/docs/components/resizable",
        description: {
          en: "Split panes with draggable separators, horizontal or vertical, with keyboard control",
          ru: "Раздвигаемые панели с перетаскиваемыми разделителями, горизонтальные и вертикальные, с управлением с клавиатуры",
        },
        category: "Layout",
        icon: GripVertical,
        keywords: [
          "resizable",
          "split pane",
          "splitter",
          "panels",
          "divider",
          "drag",
          "раздвижные панели",
          "разделитель",
        ],
      },
      {
        slug: "aspect-ratio",
        title: "Aspect Ratio",
        href: "/docs/components/aspect-ratio",
        description: {
          en: "A box that keeps a fixed width to height ratio",
          ru: "Блок с фиксированным отношением ширины к высоте",
        },
        category: "Layout",
        icon: Ratio,
        keywords: [
          "aspect ratio",
          "ratio",
          "16:9",
          "image",
          "video",
          "embed",
          "соотношение сторон",
        ],
      },
      {
        slug: "chart",
        title: "Chart",
        href: "/docs/components/chart",
        description: {
          en: "Line, area and bar charts as server-rendered SVG",
          ru: "Линейные, площадные и столбчатые графики серверным SVG",
        },
        category: "Data",
        icon: ChartLine,
        keywords: [
          "chart",
          "graph",
          "line",
          "area",
          "bar",
          "svg",
          "plot",
          "график",
          "диаграмма",
          "тренд",
          "динамика",
          "sparkline",
          "trend",
        ],
      },
      {
        slug: "date-picker",
        title: "Date Picker",
        href: "/docs/components/date-picker",
        description: {
          en: "Date and range picker with ISO values and native form fields",
          ru: "Выбор даты и диапазона с ISO-значениями и полями формы",
        },
        category: "Inputs",
        icon: CalendarDays,
        keywords: ["date", "datepicker", "range", "calendar", "дата", "период"],
      },
      {
        slug: "calendar",
        title: "Calendar",
        href: "/docs/components/calendar",
        description: {
          en: "Month calendar with single date and range selection",
          ru: "Календарь месяца с выбором даты и диапазона",
        },
        category: "Inputs",
        icon: CalendarDays,
        keywords: [
          "calendar",
          "date",
          "date picker",
          "range",
          "datepicker",
          "календарь",
          "дата",
          "диапазон",
        ],
      },
      {
        slug: "status-headline",
        title: "Status Headline",
        href: "/docs/components/status-headline",
        description: {
          en: "The answer of a dashboard in one phrase",
          ru: "Ответ пульта одной фразой",
        },
        category: "Feedback",
        icon: CircleCheckBig,
        keywords: [
          "status",
          "headline",
          "verdict",
          "health",
          "summary",
          "dashboard",
          "overview",
          "статус",
          "вердикт",
          "состояние",
          "сводка",
          "пульт",
          "дашборд",
        ],
        onPreview: true,
      },
      {
        slug: "attention-list",
        title: "Attention List",
        href: "/docs/components/attention-list",
        description: {
          en: "What needs attention, one row per case",
          ru: "Что требует внимания, по строке на дело",
        },
        category: "Feedback",
        icon: ListTodo,
        keywords: [
          "attention",
          "issues",
          "problems",
          "warnings",
          "todo",
          "inbox",
          "dashboard",
          "внимание",
          "проблемы",
          "предупреждения",
          "дела",
          "задачи",
          "пульт",
        ],
        onPreview: true,
      },
      {
        slug: "alert",
        title: "Alert",
        href: "/docs/components/alert",
        description: {
          en: "Callout with an icon, a title and a description",
          ru: "Блок-уведомление с иконкой, заголовком и описанием",
        },
        category: "Feedback",
        icon: TriangleAlert,
        keywords: [
          "alert",
          "callout",
          "notice",
          "banner",
          "message",
          "error",
          "warning",
          "предупреждение",
          "тревога",
          "внимание",
          "сбой",
          "проблема",
          "incident",
        ],
      },
      // Coming Soon components (alphabetically sorted)
      {
        slug: "card-fan",
        title: "Card Fan",
        href: "/docs/components/card-fan",
        description: {
          en: "Lift cards in a wave and reveal one or three at a time.",
          ru: "Веер карт с волной при наведении и раскрытием одной или трёх карт.",
        },
        category: "Display",
        icon: Layers,
        keywords: [
          "deck",
          "cards",
          "tarot",
          "shuffle",
          "веер",
          "карты",
          "таро",
          "колода",
        ],
      },
      {
        slug: "star-field",
        title: "Star Field",
        href: "/docs/components/star-field",
        description: {
          en: "A CSS starry sky with a slow, independent shimmer.",
          ru: "Звёздное небо на CSS с медленным мерцанием отдельных звёзд.",
        },
        category: "Display",
        icon: Orbit,
        keywords: [
          "stars",
          "sky",
          "twinkle",
          "background",
          "starfield",
          "звёзды",
          "звезды",
          "фон",
          "небо",
          "мерцание",
        ],
      },
      {
        slug: "avatar-group",
        title: "Avatar Group",
        href: "/docs/components/avatar-group",
        description: {
          en: "Overlapping avatars with initials, status dots and a +N bubble",
          ru: "Аватары внахлёст с инициалами, статусом и счётчиком +N",
        },
        category: "Display",
        icon: Users,
        keywords: [
          "avatar",
          "avatar group",
          "stack",
          "initials",
          "status",
          "presence",
          "team",
          "members",
        ],
      },
      {
        slug: "combobox",
        title: "Combobox",
        href: "/docs/components/combobox",
        description: {
          en: "Autocomplete field with a filtered list, chips and custom values",
          ru: "Поле с автодополнением: фильтр списка, чипы и свои значения",
        },
        category: "Inputs",
        icon: ListFilter,
        keywords: [
          "combobox",
          "autocomplete",
          "typeahead",
          "multiselect",
          "tags",
          "search",
          "select",
        ],
      },
      {
        slug: "context-menu",
        title: "Context Menu",
        href: "/docs/components/context-menu",
        description: {
          en: "Right-click and long-press menu with submenus",
          ru: "Меню по правому клику и долгому нажатию с подменю",
        },
        category: "Overlay",
        icon: MousePointerClick,
        keywords: [
          "context menu",
          "right click",
          "long press",
          "menu",
          "popover",
          "submenu",
          "контекстное меню",
        ],
      },
      {
        slug: "data-table",
        title: "Data Table",
        href: "/docs/components/data-table",
        description: {
          en: "Server-rendered table with sorting, search, pagination and checkbox selection",
          ru: "Таблица, которая рендерится на сервере: сортировка, поиск, страницы и выбор строк",
        },
        category: "Data",
        icon: Grid3x3,
        keywords: [
          "table",
          "data grid",
          "sort",
          "pagination",
          "selection",
          "filter",
          "search",
          "rows",
          "таблица",
          "реестр",
          "записи",
          "dashboard",
          "дашборд",
        ],
      },
      {
        slug: "filter-builder",
        title: "Filter Builder",
        href: "/docs/components/filter-builder",
        description: {
          en: "Conditions of a list: field, operator and value with and / or",
          ru: "Условия для списка: поле, условие и значение с «и» и «или»",
        },
        category: "Data",
        icon: ListFilter,
        isNew: true,
        keywords: [
          "filter",
          "query",
          "conditions",
          "where",
          "table",
          "search",
          "фильтр",
          "условия",
        ],
      },
      {
        slug: "value-diff",
        title: "Value Diff",
        href: "/docs/components/value-diff",
        description: {
          en: "Two states of a record side by side, one row per field",
          ru: "Два состояния записи рядом, по строке на поле",
        },
        category: "Data",
        icon: GitCompareArrows,
        isNew: true,
        keywords: [
          "diff",
          "compare",
          "versions",
          "history",
          "changes",
          "before after",
          "сравнение",
          "версии",
        ],
      },
      {
        slug: "masonry-grid",
        title: "Masonry Grid",
        href: "/docs/components/masonry-grid",
        description: {
          en: "Masonry layout on CSS Grid Lanes with a multi-column fallback",
          ru: "Masonry-раскладка на CSS Grid Lanes с запасным вариантом на колонках",
        },
        category: "Layout",
        icon: LayoutDashboard,
        keywords: [
          "masonry",
          "pinterest",
          "grid",
          "grid-lanes",
          "columns",
          "gallery",
          "layout",
        ],
      },
      {
        slug: "prompt-input",
        title: "Prompt Input",
        href: "/docs/components/prompt-input",
        description: {
          en: "Chat composer with a growing textarea, attachments and a stop button",
          ru: "Поле сообщения для чата: растущий textarea, вложения и кнопка «Стоп»",
        },
        category: "Inputs",
        icon: MessageSquare,
        keywords: [
          "prompt",
          "chat",
          "ai",
          "composer",
          "message",
          "textarea",
          "attachments",
          "промпт",
          "чат",
          "сообщение",
        ],
      },
      {
        slug: "select",
        title: "Select",
        href: "/docs/components/select",
        description: {
          en: "Native select with a styled picker: icons, descriptions, check mark",
          ru: "Нативный select с оформленным списком: иконки, описания, галочка",
        },
        category: "Inputs",
        icon: ChevronsUpDown,
        keywords: [
          "select",
          "dropdown",
          "option",
          "picker",
          "base-select",
          "form",
          "выбор",
          "выпадающий список",
          "фильтр",
        ],
      },
      {
        slug: "repeater",
        title: "Repeater",
        href: "/docs/components/repeater",
        description: {
          en: "List of equal groups of fields: add, remove, fold and reorder",
          ru: "Список одинаковых групп полей: добавить, удалить, свернуть, переставить",
        },
        category: "Inputs",
        icon: ListPlus,
        isNew: true,
        keywords: [
          "array field",
          "rows",
          "list",
          "form",
          "reorder",
          "add remove",
          "dynamic form",
          "список",
          "повторяющиеся поля",
        ],
      },
      {
        slug: "tag-input",
        title: "Tag Input",
        href: "/docs/components/tag-input",
        description: {
          en: "Text field that turns typed or pasted text into removable tags",
          ru: "Поле, которое превращает введённый или вставленный текст в теги",
        },
        category: "Inputs",
        icon: Tags,
        keywords: [
          "tags",
          "chips",
          "tokens",
          "multi value",
          "email recipients",
          "autocomplete",
          "теги",
          "чипсы",
          "метки",
        ],
      },
      {
        slug: "slider",
        title: "Slider",
        href: "/docs/components/slider",
        description: {
          en: "Range slider input component",
          ru: "Слайдер для выбора диапазона",
        },
        category: "Inputs",
        icon: Gauge,
        isDraft: true,
        keywords: ["range", "slider", "input", "form"],
      },
      {
        slug: "switch",
        title: "Switch",
        href: "/docs/components/switch",
        description: {
          en: "Native on/off switch with a spring knob animation. Works without JavaScript and submits its value in forms.",
          ru: "Нативный переключатель с пружинной анимацией шарика. Работает без JavaScript и отправляет значение в форме.",
        },
        category: "Inputs",
        icon: ToggleLeft,
        keywords: ["toggle", "switch", "on", "off", "form"],
      },
      {
        slug: "booking-calendar",
        title: "Booking Calendar",
        href: "/docs/components/booking-calendar",
        description: {
          en: "Month grid with free time slots and an async book button",
          ru: "Сетка месяца со свободным временем и асинхронной записью",
        },
        category: "Inputs",
        icon: CalendarClock,
        keywords: [
          "booking",
          "calendar",
          "schedule",
          "slots",
          "appointment",
          "date",
        ],
      },
      {
        slug: "compare-slider",
        title: "Compare Slider",
        href: "/docs/components/compare-slider",
        description: {
          en: "Before/after comparison with a draggable divider",
          ru: "Сравнение «до/после» с перетаскиваемым разделителем",
        },
        category: "Media",
        icon: SplitSquareHorizontal,
        keywords: [
          "before",
          "after",
          "compare",
          "image",
          "slider",
          "clip-path",
        ],
      },
      {
        slug: "corner-badge",
        title: "Corner Badge",
        href: "/docs/components/corner-badge",
        description: {
          en: "Badge in a card corner with concave notches on both sides",
          ru: "Бейдж в углу карточки с вогнутыми скруглениями по бокам",
        },
        category: "Display",
        icon: BadgePercent,
        keywords: ["badge", "corner", "card", "notch", "label"],
      },
      {
        slug: "hover-scroll-screenshot",
        title: "Hover Scroll Screenshot",
        href: "/docs/components/hover-scroll-screenshot",
        description: {
          en: "Tall screenshot that scrolls inside a fixed frame on hover",
          ru: "Длинный скриншот прокручивается в рамке при наведении",
        },
        category: "Media",
        icon: ScrollText,
        keywords: [
          "screenshot",
          "scroll",
          "hover",
          "portfolio",
          "preview",
          "web animations",
        ],
      },
      {
        slug: "marquee",
        title: "Marquee",
        href: "/docs/components/marquee",
        description: {
          en: "Infinite CSS ticker with faded edges and speed in px per second",
          ru: "Бесконечная лента на CSS с затуханием по краям",
        },
        category: "Marketing",
        icon: GalleryHorizontalEnd,
        keywords: [
          "marquee",
          "ticker",
          "logos",
          "scroll",
          "infinite",
          "carousel",
        ],
      },
      {
        slug: "option-picker",
        title: "Option Picker",
        href: "/docs/components/option-picker",
        description: {
          en: "Single choice as segments, rows, tiles, a slider or bars",
          ru: "Выбор одного значения: сегменты, строки, плитки, ползунок, столбики",
        },
        category: "Inputs",
        icon: CircleDot,
        keywords: [
          "radio",
          "radiogroup",
          "select",
          "segmented",
          "choice",
          "picker",
        ],
      },
      {
        slug: "phone-input",
        title: "Phone Input",
        href: "/docs/components/phone-input",
        description: {
          en: "Phone field with a country select and live mask, returns E.164",
          ru: "Поле телефона с выбором страны и маской, отдаёт E.164",
        },
        category: "Inputs",
        icon: Phone,
        keywords: ["phone", "tel", "mask", "e164", "country", "input"],
      },
      {
        slug: "quantity-slider",
        title: "Quantity Slider",
        href: "/docs/components/quantity-slider",
        description: {
          en: "Quantity input with stepper buttons, a slider and a live total",
          ru: "Поле количества с кнопками, ползунком и итоговой суммой",
        },
        category: "Inputs",
        icon: Calculator,
        keywords: ["quantity", "stepper", "slider", "cart", "units"],
      },
      {
        slug: "range-slider",
        title: "Range Slider",
        href: "/docs/components/range-slider",
        description: {
          en: "Two-thumb range slider built on native range inputs",
          ru: "Слайдер диапазона с двумя ручками на нативных range-полях",
        },
        category: "Inputs",
        icon: SlidersHorizontal,
        keywords: ["range", "slider", "filter", "price", "min max"],
      },
      {
        slug: "rating-breakdown",
        title: "Rating Breakdown",
        href: "/docs/components/rating-breakdown",
        description: {
          en: "Average score with stars and a per-score vote distribution",
          ru: "Средняя оценка со звёздами и распределение голосов по баллам",
        },
        category: "Display",
        icon: ChartBarDecreasing,
        keywords: ["rating", "reviews", "distribution", "stars", "average"],
      },
      {
        slug: "rating",
        title: "Rating",
        href: "/docs/components/rating",
        description: {
          en: "Star rating input with keyboard support and a read-only mode",
          ru: "Оценка звёздами с клавиатурой и режимом только для чтения",
        },
        category: "Inputs",
        icon: Star,
        keywords: ["rating", "stars", "review", "score", "radiogroup"],
      },
      {
        slug: "signature-pad",
        title: "Signature Pad",
        href: "/docs/components/signature-pad",
        description: {
          en: "Canvas signature field with smooth strokes, undo and PNG export",
          ru: "Поле для подписи на canvas: сглаженные штрихи, отмена и экспорт в PNG",
        },
        category: "Inputs",
        icon: Signature,
        keywords: ["signature", "canvas", "draw", "sign", "pointer"],
      },
      {
        slug: "step-progress",
        title: "Step Progress",
        href: "/docs/components/step-progress",
        description: {
          en: "Step bar with running dashes, a marker dot and a 04 / 05 counter",
          ru: "Полоса шагов с бегущим пунктиром, точкой и счётчиком 04 / 05",
        },
        category: "Feedback",
        icon: GitCommitHorizontal,
        keywords: ["progress", "steps", "stepper", "progressbar", "form"],
      },
      {
        slug: "step-wizard",
        title: "Step Wizard",
        href: "/docs/components/step-wizard",
        description: {
          en: "One question per screen with progress, validation and transitions",
          ru: "Один вопрос на экран: прогресс, проверка шагов и переходы",
        },
        category: "Inputs",
        icon: ListChecks,
        keywords: [
          "wizard",
          "steps",
          "form",
          "quiz",
          "onboarding",
          "multi-step",
        ],
      },
      {
        slug: "testimonial-rotator",
        title: "Testimonial Rotator",
        href: "/docs/components/testimonial-rotator",
        description: {
          en: "Auto-rotating testimonials with a progress ring around the avatar",
          ru: "Отзывы сменяются сами, вокруг аватарки идёт кольцо прогресса",
        },
        category: "Marketing",
        icon: MessageSquareQuote,
        keywords: [
          "testimonials",
          "reviews",
          "quotes",
          "carousel",
          "social proof",
        ],
      },
      {
        slug: "video-dialog",
        title: "Video Dialog",
        href: "/docs/components/video-dialog",
        description: {
          en: "Video preview that expands into a modal player",
          ru: "Превью видео раскрывается в модальный плеер",
        },
        category: "Media",
        icon: CirclePlay,
        keywords: [
          "video",
          "dialog",
          "modal",
          "player",
          "view transitions",
          "lightbox",
        ],
      },
      {
        slug: "video-hover-preview",
        title: "Video Hover Preview",
        href: "/docs/components/video-hover-preview",
        description: {
          en: "Video card: muted preview with captions on hover, sound on click",
          ru: "Карточка видео: превью без звука с субтитрами, звук по клику",
        },
        category: "Media",
        icon: MonitorPlay,
        keywords: [
          "video",
          "hover",
          "preview",
          "card",
          "autoplay",
          "gallery",
          "testimonial",
          "review",
          "captions",
          "subtitles",
          "vtt",
        ],
      },
      {
        slug: "story-player",
        title: "Story Player",
        href: "/docs/components/story-player",
        description: {
          en: "Stories-style player: 9:16 card, segmented progress, tap zones, hold to pause",
          ru: "Плеер историй: карточка 9:16, сегментный прогресс, тап-зоны, пауза удержанием",
        },
        category: "Media",
        icon: Smartphone,
        keywords: [
          "story",
          "stories",
          "instagram",
          "reels",
          "slideshow",
          "vertical",
          "video",
          "progress",
          "ken burns",
        ],
      },
      {
        slug: "video-synced-steps",
        title: "Video Synced Steps",
        href: "/docs/components/video-synced-steps",
        description: {
          en: "Highlights the current step as the video plays",
          ru: "Подсвечивает текущий шаг по ходу видео",
        },
        category: "Media",
        icon: ListVideo,
        keywords: ["video", "steps", "tutorial", "how-to", "sync", "progress"],
      },
      {
        slug: "searchbar",
        title: "Searchbar",
        href: "/docs/components/searchbar",
        description: {
          en: "Input with async suggestions, debounce and request cancelling",
          ru: "Поле с асинхронными подсказками, задержкой и отменой запросов",
        },
        category: "Inputs",
        icon: TextSearch,
        keywords: [
          "searchbar",
          "search",
          "autocomplete",
          "async",
          "combobox",
          "suggestions",
          "typeahead",
        ],
      },
      {
        slug: "burger-button",
        title: "Burger Button",
        href: "/docs/components/burger-button",
        description: {
          en: "Menu toggle with uneven lines that morph into a cross",
          ru: "Кнопка-бургер из линий разной длины, превращается в крестик",
        },
        category: "Navigation",
        icon: Menu,
        keywords: ["burger", "hamburger", "menu", "toggle", "button"],
      },
      {
        slug: "contact-popover",
        title: "Contact Popover",
        href: "/docs/components/contact-popover",
        description: {
          en: "A button that opens a short contact form in a popover, to collect leads",
          ru: "Кнопка, которая открывает короткую форму заявки во всплывающем окне",
        },
        category: "Marketing",
        icon: MessageSquareText,
        keywords: [
          "contact",
          "contact form",
          "lead",
          "lead form",
          "feedback",
          "call to action",
          "cta",
          "request",
          "callback",
          "popover",
          "header",
          "consent",
        ],
      },
      {
        slug: "cookie-consent",
        title: "Cookie Consent",
        href: "/docs/components/cookie-consent",
        description: {
          en: "Cookie banner with categories, stored choice and a hook",
          ru: "Cookie-баннер с категориями, сохранённым выбором и хуком",
        },
        category: "Feedback",
        icon: Cookie,
        keywords: [
          "cookie",
          "consent",
          "gdpr",
          "banner",
          "privacy",
          "localStorage",
        ],
      },
      {
        slug: "copy-button",
        title: "Copy Button",
        href: "/docs/components/copy-button",
        description: {
          en: "Copy button whose icon turns into a check mark",
          ru: "Кнопка копирования, иконка которой превращается в галочку",
        },
        category: "Utilities",
        icon: Copy,
        keywords: ["copy", "clipboard", "button", "check"],
      },
      {
        slug: "copy-field",
        title: "Copy Field",
        href: "/docs/components/copy-field",
        description: {
          en: "Label and value row that copies the value on click",
          ru: "Строка «подпись: значение», которая копирует значение по клику",
        },
        category: "Display",
        icon: ClipboardList,
        keywords: ["copy", "field", "label", "value", "details", "admin"],
      },
      {
        slug: "details-accordion",
        title: "Details Accordion",
        href: "/docs/components/details-accordion",
        description: {
          en: "Accordion on native details with exclusive mode and no JavaScript",
          ru: "Аккордеон на нативном details: открыт один пункт, без JavaScript",
        },
        category: "Display",
        icon: ListCollapse,
        keywords: [
          "accordion",
          "details",
          "summary",
          "faq",
          "collapse",
          "disclosure",
          "аккордеон",
          "раскрытие",
          "свернуть",
          "подробности",
        ],
      },
      {
        slug: "dropzone",
        title: "Dropzone",
        href: "/docs/components/dropzone",
        description: {
          en: "File upload area with previews, validation and paste support",
          ru: "Зона загрузки файлов с превью, проверками и вставкой из буфера",
        },
        category: "Inputs",
        icon: CloudUpload,
        keywords: [
          "upload",
          "file",
          "dropzone",
          "drag",
          "drop",
          "image",
          "preview",
        ],
      },
      {
        slug: "floating-label-input",
        title: "Floating Label Input",
        href: "/docs/components/floating-label-input",
        description: {
          en: "Input and textarea with a label that floats up on focus",
          ru: "Поле и textarea с подписью, которая поднимается при фокусе",
        },
        category: "Inputs",
        icon: TextCursorInput,
        keywords: ["input", "textarea", "label", "floating", "form", "field"],
      },
      {
        slug: "install-command",
        title: "Install Command",
        href: "/docs/components/install-command",
        description: {
          en: "Install command with npm, pnpm, yarn and bun tabs",
          ru: "Команда установки с вкладками npm, pnpm, yarn и bun",
        },
        category: "Utilities",
        icon: Terminal,
        keywords: ["install", "npm", "pnpm", "yarn", "bun", "command", "tabs"],
      },
      {
        slug: "toast",
        title: "Toast",
        href: "/docs/components/toast",
        description: {
          en: "Toasts on native HTML and CSS, a stack as in sonner without dependencies",
          ru: "Тосты на нативных HTML и CSS, стопка как у sonner без зависимостей",
        },
        category: "Feedback",
        icon: BellRing,
        keywords: [
          "toast",
          "notification",
          "snackbar",
          "sonner",
          "popover",
          "alert",
          "message",
          "native",
        ],
      },
      {
        slug: "notification-prompt",
        title: "Notification Prompt",
        href: "/docs/components/notification-prompt",
        description: {
          en: "Banner that asks the user to turn on browser notifications",
          ru: "Плашка с просьбой включить уведомления в браузере",
        },
        category: "Feedback",
        icon: Bell,
        keywords: ["notifications", "push", "permission", "banner", "bell"],
      },
      {
        slug: "otp-input",
        title: "OTP Input",
        href: "/docs/components/otp-input",
        description: {
          en: "One-time code field with paste, caret and animated messages",
          ru: "Поле одноразового кода со вставкой, кареткой и анимацией текста",
        },
        category: "Inputs",
        icon: RectangleEllipsis,
        keywords: ["otp", "code", "pin", "verification", "sms", "2fa"],
      },
      {
        slug: "paint-roller-loader",
        title: "Paint Roller Loader",
        href: "/docs/components/paint-roller-loader",
        description: {
          en: "CSS loader where a paint roller covers a stripe",
          ru: "CSS-лоадер: малярный валик закрашивает полосу",
        },
        category: "Feedback",
        icon: PaintRoller,
        keywords: ["loader", "paint", "roller", "loading", "css", "animation"],
      },
      {
        slug: "progress-ring",
        title: "Progress Ring",
        href: "/docs/components/progress-ring",
        description: {
          en: "SVG progress ring with thresholds and indeterminate mode",
          ru: "Кольцо прогресса на SVG с порогами и бесконечным режимом",
        },
        category: "Feedback",
        icon: CircleDashed,
        keywords: [
          "progress",
          "ring",
          "circle",
          "circular",
          "loader",
          "percentage",
          "кольцо",
          "процент",
          "оценка",
          "score",
        ],
      },
      {
        slug: "relative-time",
        title: "Relative Time",
        href: "/docs/components/relative-time",
        description: {
          en: "“5 minutes ago” that updates itself and flags stale data",
          ru: "«5 минут назад», которое обновляется само и видит устаревшее",
        },
        category: "Display",
        icon: History,
        keywords: [
          "time",
          "date",
          "ago",
          "relative",
          "intl",
          "stale",
          "свежесть",
          "обновлено",
          "давность",
          "freshness",
          "updated",
        ],
      },
      {
        slug: "responsive-hint",
        title: "Responsive Hint",
        href: "/docs/components/responsive-hint",
        description: {
          en: "Help icon: a tooltip with a mouse, a bottom sheet on touch screens",
          ru: "Значок подсказки: тултип при мыши, шторка на сенсорных экранах",
        },
        category: "Overlay",
        icon: CircleHelp,
        keywords: [
          "tooltip",
          "hint",
          "help",
          "sheet",
          "drawer",
          "mobile",
          "подсказка",
          "пояснение",
          "справка",
        ],
      },
      {
        slug: "ripple-loader",
        title: "Ripple Loader",
        href: "/docs/components/ripple-loader",
        description: {
          en: "Grid of dots lit by a wave from the center or a corner",
          ru: "Сетка точек, которые зажигаются волной от центра или угла",
        },
        category: "Feedback",
        icon: Grid3x3,
        keywords: ["loader", "spinner", "grid", "dots", "ripple", "loading"],
      },
      {
        slug: "scroll-spy",
        title: "ScrollSpy",
        href: "/docs/components/scroll-spy",
        description: {
          en: "Floating section navigation: an icon rail that expands on hover",
          ru: "Плавающая навигация по разделам: колонка иконок, раскрывается при наведении",
        },
        category: "Navigation",
        icon: PanelBottom,
        keywords: [
          "scroll spy",
          "scrollspy",
          "sections",
          "floating",
          "navigation",
          "dock",
        ],
      },
      {
        slug: "share-buttons",
        title: "Share Buttons",
        href: "/docs/components/share-buttons",
        description: {
          en: "Share links for networks, copy link and the system share sheet",
          ru: "Кнопки «Поделиться», копирование ссылки и системное меню",
        },
        category: "Utilities",
        icon: Share2,
        keywords: [
          "share",
          "social",
          "copy link",
          "telegram",
          "whatsapp",
          "navigator.share",
        ],
      },
      {
        slug: "timeline",
        title: "Timeline",
        href: "/docs/components/timeline",
        description: {
          en: "Vertical or horizontal timeline with step statuses",
          ru: "Вертикальный или горизонтальный таймлайн со статусами шагов",
        },
        category: "Display",
        icon: GitCommitVertical,
        keywords: [
          "timeline",
          "steps",
          "history",
          "roadmap",
          "order tracking",
          "история",
          "этапы",
          "хронология",
        ],
      },
      {
        slug: "toc-scrollspy",
        title: "Table of Contents",
        href: "/docs/components/toc-scrollspy",
        description: {
          en: "Sticky table of contents that highlights the current section",
          ru: "Липкое оглавление с подсветкой текущего раздела",
        },
        category: "Navigation",
        icon: ListTree,
        keywords: [
          "toc",
          "table of contents",
          "scrollspy",
          "anchor",
          "headings",
          "sticky",
          "оглавление",
          "содержание",
          "разделы",
        ],
      },
      {
        slug: "activity-heatmap",
        title: "Activity Heatmap",
        href: "/docs/components/activity-heatmap",
        description: {
          en: "Yearly activity grid with weeks as columns and five levels",
          ru: "Сетка активности за год: недели по столбцам, пять уровней",
        },
        category: "Data",
        icon: CalendarDays,
        keywords: [
          "heatmap",
          "activity",
          "calendar",
          "contributions",
          "grid",
          "year",
        ],
      },
      {
        slug: "fade-scroller",
        title: "Fade Scroller",
        href: "/docs/components/fade-scroller",
        description: {
          en: "Scroll container that fades its edges when there is more to scroll",
          ru: "Прокрутка с затуханием краёв, когда есть что листать",
        },
        category: "Layout",
        icon: ArrowLeftRight,
        keywords: [
          "scroll",
          "overflow",
          "fade",
          "mask",
          "table",
          "chips",
          "прокрутка",
          "края",
        ],
      },
      {
        slug: "gantt-chart",
        title: "Gantt Chart",
        href: "/docs/components/gantt-chart",
        description: {
          en: "Gantt chart for a day or a span of hours with plan and fact",
          ru: "Диаграмма Ганта на день или отрезок часов: план и факт",
        },
        category: "Data",
        icon: ChartGantt,
        keywords: ["gantt", "timeline", "schedule", "plan", "jobs", "day"],
      },
      {
        slug: "stat-card",
        title: "Stat Card",
        href: "/docs/components/stat-card",
        description: {
          en: "One number with its change and a small chart",
          ru: "Одно число, его изменение и маленький график",
        },
        category: "Data",
        icon: SquareActivity,
        keywords: [
          "stat",
          "kpi",
          "metric",
          "number",
          "change",
          "trend",
          "tile",
          "dashboard",
          "показатель",
          "метрика",
          "число",
          "динамика",
          "карточка",
          "пульт",
        ],
        onPreview: true,
      },
      {
        slug: "sparkline",
        title: "Sparkline",
        href: "/docs/components/sparkline",
        description: {
          en: "A small line chart for cards and tables",
          ru: "Маленькая линия для карточек и таблиц",
        },
        category: "Data",
        icon: Activity,
        keywords: [
          "sparkline",
          "line",
          "chart",
          "trend",
          "graph",
          "mini chart",
          "график",
          "линия",
          "динамика",
          "спарклайн",
          "тренд",
        ],
        onPreview: true,
      },
      {
        slug: "gauge",
        title: "Gauge",
        href: "/docs/components/gauge",
        description: {
          en: "Value meter as a half-circle arc or a linear scale",
          ru: "Датчик значения: полукруглая дуга или линейная шкала",
        },
        category: "Data",
        icon: Gauge,
        keywords: [
          "gauge",
          "meter",
          "score",
          "progress",
          "arc",
          "threshold",
          "датчик",
          "шкала",
          "порог",
          "оценка",
          "лимит",
          "квота",
          "остаток",
          "quota",
          "limit",
        ],
      },
      {
        slug: "image-viewer",
        title: "Image Viewer",
        href: "/docs/components/image-viewer",
        description: {
          en: "Zoom, pan and rotate an image inline or in a fullscreen dialog",
          ru: "Масштаб, перетаскивание и поворот картинки в блоке или на весь экран",
        },
        category: "Media",
        icon: ZoomIn,
        keywords: [
          "image",
          "zoom",
          "pan",
          "pinch",
          "rotate",
          "lightbox",
          "viewer",
        ],
      },
      {
        slug: "radar-chart",
        title: "Radar Chart",
        href: "/docs/components/radar-chart",
        description: {
          en: "SVG radar chart with several series, legend and tooltips",
          ru: "Радар-диаграмма на SVG с сериями, легендой и подсказками",
        },
        category: "Data",
        icon: Radar,
        keywords: ["radar", "spider", "chart", "svg", "skills", "comparison"],
      },
      {
        slug: "rotary-dial",
        title: "Rotary Dial",
        href: "/docs/components/rotary-dial",
        description: {
          en: "Circular selector you turn by dragging, wheel or arrow keys",
          ru: "Круговой селектор: крутится мышью, колесом и стрелками",
        },
        category: "Inputs",
        icon: Disc3,
        keywords: [
          "dial",
          "rotary",
          "knob",
          "wheel",
          "cipher",
          "circular",
          "slider",
        ],
      },
      {
        slug: "silhouette-reveal",
        title: "Silhouette Reveal",
        href: "/docs/components/silhouette-reveal",
        description: {
          en: "Image shown as a silhouette that smoothly reveals itself",
          ru: "Картинка в виде силуэта, который плавно раскрывается",
        },
        category: "Media",
        icon: VenetianMask,
        keywords: ["silhouette", "reveal", "mask", "quiz", "image", "guess"],
      },
      {
        slug: "stat-counter",
        title: "Stat Counter",
        href: "/docs/components/stat-counter",
        description: {
          en: "Number that counts up when it scrolls into view",
          ru: "Число досчитывает до значения при появлении на экране",
        },
        category: "Data",
        icon: Hash,
        keywords: [
          "counter",
          "stats",
          "number",
          "count up",
          "animate",
          "intl",
          "показатель",
          "метрика",
          "счётчик",
          "число",
          "metric",
          "kpi",
        ],
      },
      {
        slug: "add-to-calendar",
        title: "Add to Calendar",
        href: "/docs/components/add-to-calendar",
        description: {
          en: "Button with links to Google, Apple, Outlook and an .ics download",
          ru: "Кнопка со ссылками в Google, Apple, Outlook и скачиванием .ics",
        },
        category: "Utilities",
        icon: CalendarPlus,
        keywords: ["calendar", "ics", "google calendar", "outlook", "event"],
      },
    ],
  },
  {
    title: { en: "Effects", ru: "Эффекты" },
    slug: "effects",
    href: "/docs/effects",
    groups: EFFECT_GROUPS,
    items: [
      {
        slug: "border-beam",
        title: "Border Beam",
        href: "/docs/effects/border-beam",
        description: {
          en: "Animated border beam effect",
          ru: "Анимированный луч по границе",
        },
        category: "Decor",
        icon: Zap,
        keywords: ["border", "beam", "glow", "animation"],
      },
      {
        slug: "reveal-on-scroll",
        title: "Reveal on Scroll",
        href: "/docs/effects/reveal-on-scroll",
        description: {
          en: "Elements reveal as they enter viewport",
          ru: "Элементы появляются при попадании во вьюпорт",
        },
        category: "Scroll",
        icon: Sparkles,
        isDraft: true,
        keywords: ["reveal", "scroll", "animation", "view"],
      },
      {
        slug: "glitch-text",
        title: "Glitch Text",
        href: "/docs/effects/glitch-text",
        description: {
          en: "Animated glitch text with chromatic aberration",
          ru: "Анимированный glitch-текст с хроматической аберрацией",
        },
        category: "Text",
        isDraft: true,
        keywords: ["glitch", "text", "animation", "cyberpunk", "distortion"],
      },
      {
        slug: "confetti",
        title: "Confetti",
        href: "/docs/effects/confetti",
        description: {
          en: "Dependency-free canvas confetti burst with a hook and presets",
          ru: "Залп конфетти на canvas без зависимостей, с хуком и пресетами",
        },
        category: "Interaction",
        icon: PartyPopper,
        keywords: [
          "confetti",
          "celebration",
          "canvas",
          "particles",
          "party",
          "success",
        ],
      },
      {
        slug: "click-sparks",
        title: "Click Sparks",
        href: "/docs/effects/click-sparks",
        description: {
          en: "Spark strokes burst from every click inside a wrapper",
          ru: "Искры разлетаются из каждой точки клика внутри обёртки",
        },
        category: "Interaction",
        icon: MousePointerClick,
        keywords: ["click", "spark", "burst", "canvas", "feedback"],
      },
      {
        slug: "dashed-line",
        title: "Dashed Line",
        href: "/docs/effects/dashed-line",
        description: {
          en: "Dashed divider with faded ends and moving dashes",
          ru: "Пунктирный разделитель с затуханием на концах и бегущими штрихами",
        },
        category: "Decor",
        icon: SeparatorHorizontal,
        keywords: ["dashed", "divider", "line", "separator", "css"],
      },
      {
        slug: "dither-background",
        title: "Dither Background",
        href: "/docs/effects/dither-background",
        description: {
          en: "Animated two-color background with ordered Bayer dithering",
          ru: "Анимированный двухцветный фон с dithering по матрице Байера",
        },
        category: "Decor",
        icon: Grid3x3,
        keywords: ["dither", "bayer", "pixel", "canvas", "background", "retro"],
      },
      {
        slug: "highlight-text",
        title: "Highlight Text",
        href: "/docs/effects/highlight-text",
        description: {
          en: "Search match highlighting with an optional marker animation",
          ru: "Подсветка совпадений поиска с анимацией маркера по желанию",
        },
        category: "Text",
        icon: Highlighter,
        keywords: ["highlight", "search", "mark", "query", "diacritics"],
      },
      {
        slug: "mesh-gradient",
        title: "Mesh Gradient",
        href: "/docs/effects/mesh-gradient",
        description: {
          en: "Blurred color blobs drifting under a film grain layer",
          ru: "Размытые цветные пятна плавают под слоем зерна",
        },
        category: "Decor",
        icon: Blend,
        keywords: ["gradient", "mesh", "blur", "grain", "noise", "background"],
      },
      {
        slug: "circular-text",
        title: "Circular Text",
        href: "/docs/effects/circular-text",
        description: {
          en: "Text laid out on a circle that slowly rotates",
          ru: "Текст по окружности, медленно вращающийся",
        },
        category: "Text",
        icon: Orbit,
        keywords: [
          "circular",
          "text",
          "circle",
          "badge",
          "rotate",
          "round",
          "ring",
        ],
      },
      {
        slug: "rotating-text",
        title: "Rotating Text",
        href: "/docs/effects/rotating-text",
        description: {
          en: "Word that flips to the next one letter by letter",
          ru: "Слово, которое по буквам переворачивается в следующее",
        },
        category: "Text",
        icon: RotateCw,
        keywords: ["rotate", "words", "flip", "headline", "text"],
      },
      {
        slug: "scroll-word-reveal",
        title: "Scroll Word Reveal",
        href: "/docs/effects/scroll-word-reveal",
        description: {
          en: "Paragraph whose words fade in out of a blur as you scroll",
          ru: "Абзац, слова которого проявляются из размытия при прокрутке",
        },
        category: "Scroll",
        icon: ScrollText,
        keywords: ["scroll", "words", "reveal", "blur", "text"],
      },
      {
        slug: "theme-transition",
        title: "Theme Transition",
        href: "/docs/effects/theme-transition",
        description: {
          en: "Animated theme switch with the View Transitions API",
          ru: "Анимированная смена темы через View Transitions API",
        },
        category: "Interaction",
        icon: SunMoon,
        keywords: [
          "theme",
          "dark mode",
          "view transitions",
          "toggle",
          "circle",
          "wipe",
          "blur",
          "diamond",
        ],
      },
    ],
  },
  {
    title: { en: "Hooks", ru: "Хуки" },
    slug: "hooks",
    href: "/docs/hooks",
    items: [
      {
        slug: "use-copy-to-clipboard",
        title: "useCopyToClipboard",
        href: "/docs/hooks/use-copy-to-clipboard",
        description: {
          en: "Copy text with a copied state and a fallback for http",
          ru: "Копирование текста с флагом copied и запасным способом для http",
        },
        category: "Hooks",
        icon: ClipboardCopy,
        keywords: ["copy", "clipboard", "paste"],
      },
      {
        slug: "use-file-drop",
        title: "useFileDrop",
        href: "/docs/hooks/use-file-drop",
        description: {
          en: "Drag-and-drop files onto any element, with accept filtering",
          ru: "Перетаскивание файлов на любой элемент с фильтром по типу",
        },
        category: "Hooks",
        icon: FileInput,
        keywords: ["drag", "drop", "file", "upload", "dnd", "hook"],
      },
      {
        slug: "use-now",
        title: "useNow",
        href: "/docs/hooks/use-now",
        description: {
          en: "Current time on a shared interval, safe for hydration",
          ru: "Текущее время на общем таймере без ошибок гидрации",
        },
        category: "Hooks",
        icon: Clock,
        keywords: ["time", "now", "clock", "interval", "hydration"],
      },
      {
        slug: "use-notification-permission",
        title: "useNotificationPermission",
        href: "/docs/hooks/use-notification-permission",
        description: {
          en: "Browser notification permission with quiet days",
          ru: "Разрешение на уведомления в браузере с периодом тишины",
        },
        category: "Hooks",
        icon: BellRing,
        keywords: ["notifications", "permission", "push", "dismiss"],
      },
      {
        slug: "use-scroll-spy",
        title: "useScrollSpy",
        href: "/docs/hooks/use-scroll-spy",
        description: {
          en: "Returns the id of the section currently in view",
          ru: "Возвращает id раздела, который сейчас на экране",
        },
        category: "Hooks",
        icon: ScanEye,
        keywords: [
          "scroll",
          "spy",
          "intersection",
          "observer",
          "toc",
          "active",
          "section",
        ],
      },
      {
        slug: "use-keyboard-layout",
        title: "useKeyboardLayout",
        href: "/docs/hooks/use-keyboard-layout",
        description: {
          en: "Spot text typed on the wrong keyboard layout and fix it",
          ru: "Находит текст, набранный не в той раскладке, и исправляет его",
        },
        category: "Hooks",
        icon: Languages,
        keywords: [
          "keyboard",
          "layout",
          "qwerty",
          "jcuken",
          "russian",
          "convert",
          "typo",
        ],
      },
      {
        slug: "use-deferred-interaction",
        title: "useDeferredInteraction",
        href: "/docs/hooks/use-deferred-interaction",
        description: {
          en: "Flag that turns on after the first user interaction or a timeout",
          ru: "Флаг, который включается после первого действия или по таймауту",
        },
        category: "Hooks",
        icon: MousePointerClick,
        keywords: [
          "defer",
          "third-party",
          "scripts",
          "performance",
          "interaction",
        ],
      },
      {
        slug: "use-horizontal-wheel",
        title: "useHorizontalWheel",
        href: "/docs/hooks/use-horizontal-wheel",
        description: {
          en: "Vertical mouse wheel scrolls a horizontal row",
          ru: "Вертикальное колесо мыши прокручивает горизонтальный ряд",
        },
        category: "Hooks",
        icon: MoveHorizontal,
        keywords: ["wheel", "horizontal", "scroll", "carousel"],
      },
      {
        slug: "use-keyboard-fit",
        title: "useKeyboardFit",
        href: "/docs/hooks/use-keyboard-fit",
        description: {
          en: "On-screen keyboard height from visualViewport as a value and CSS vars",
          ru: "Высота экранной клавиатуры из visualViewport и CSS-переменные",
        },
        category: "Hooks",
        icon: Keyboard,
        keywords: ["keyboard", "visual viewport", "ios", "mobile", "input"],
      },
      {
        slug: "use-near-viewport",
        title: "useNearViewport",
        href: "/docs/hooks/use-near-viewport",
        description: {
          en: "One-shot flag for elements that come close to the screen",
          ru: "Флаг, который один раз включается у элементов рядом с экраном",
        },
        category: "Hooks",
        icon: Eye,
        keywords: [
          "lazy",
          "intersection observer",
          "viewport",
          "defer",
          "performance",
        ],
      },
      {
        slug: "use-scroll-threshold",
        title: "useScrollThreshold",
        href: "/docs/hooks/use-scroll-threshold",
        description: {
          en: "Scrolled-past-threshold flag with hysteresis for sticky headers",
          ru: "Флаг прокрутки за порог с гистерезисом для липкой шапки",
        },
        category: "Hooks",
        icon: ArrowDownToLine,
        keywords: ["scroll", "sticky", "header", "threshold", "hysteresis"],
      },
      {
        slug: "use-sound-effects",
        title: "useSoundEffects",
        href: "/docs/hooks/use-sound-effects",
        description: {
          en: "Interface sounds synthesized with Web Audio, no audio files",
          ru: "Звуки интерфейса через Web Audio, без аудиофайлов",
        },
        category: "Hooks",
        icon: Volume2,
        keywords: ["sound", "audio", "web audio", "feedback", "click"],
      },
    ],
  },
  {
    title: { en: "Icons", ru: "Иконки" },
    slug: "icons",
    items: [
      {
        slug: "animated-icons",
        title: { en: "Animated icons", ru: "Анимированные" },
        href: "/docs/icons",
        description: {
          en: "Line icons animated with CSS only",
          ru: "Линейные иконки с анимацией только на CSS",
        },
        icon: Shapes,
        isDraft: true,
        onPreview: true,
        inDevelopment: true,
        keywords: ["icons", "animated", "lucide", "svg"],
      },
    ],
  },
]

// A review decision may precede promotion to the installable registry.
const pendingPromotion = new Set(drafts.items.map((item) => item.name))

function reviewStatus(slug: string): ReviewStatus {
  const items = decisions.items as Record<string, { status: ReviewStatus }>
  return items[slug]?.status || ""
}

const isPublished = (slug: string) =>
  reviewStatus(slug) === "accepted" && !pendingPromotion.has(slug)

/** How many items carry the "New" badge at the same time */
const NEW_LIMIT = 10

/**
 * Latest components, effects and hooks, newest first. Add a new slug on top:
 * the first NEW_LIMIT published ones get the badge, older ones lose it.
 * Drafts wait here without taking a place.
 */
export const LATEST_ITEMS = [
  "card-fan",
  "star-field",
  "announcement-bar",
  "cart-popover",
  "contact-popover",
  "infinite-grid",
  "3d-decorations",
  "category-hero",
  "date-picker",
  "code-block",
  "questionnaire",
  "message-scroller",
  "hover-card",
  "split-button",
  "slide-to-confirm",
  "dynamic-grid-gallery",
]

const newSlugs = new Set(LATEST_ITEMS.filter(isPublished).slice(0, NEW_LIMIT))

/**
 * Main documentation navigation structure (sorted)
 */
export const docsNavigation: NavSection[] = rawNavigation.map((section) => ({
  ...section,
  items: sortNavItems(section.items).map((item) => {
    if (!["components", "effects", "hooks"].includes(section.slug)) return item
    return {
      ...item,
      reviewStatus: reviewStatus(item.slug),
      isDraft: !isPublished(item.slug),
      isNew: newSlugs.has(item.slug),
    }
  }),
}))

/**
 * Get all navigation items flattened
 */
export function getAllNavItems(): NavItem[] {
  return docsNavigation.flatMap((section) => section.items)
}

/**
 * Get navigation item by slug
 */
export function getNavItemBySlug(slug: string): NavItem | undefined {
  return getAllNavItems().find((item) => item.slug === slug)
}

/**
 * Get display title for a slug (for breadcrumbs)
 */
export function getSlugTitle(slug: string): Localized {
  // Check sections first
  const section = docsNavigation.find((s) => s.slug === slug)
  if (section) return section.title

  // Check items
  const item = getNavItemBySlug(slug)
  if (item) {
    return typeof item.title === "string"
      ? { en: item.title, ru: item.title }
      : item.title
  }

  if (slug === "blocks") return { en: "Blocks", ru: "Блоки" }

  // Block categories (e.g. "e-commerce", "ai") have their own names
  const category = BLOCK_CATEGORIES.find((c) => c.slug === slug)
  if (category) return category.name

  // Fallback: capitalize slug
  const title = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
  return { en: title, ru: title }
}

/**
 * Filter out draft items in production and remove empty sections.
 * Preview keeps the drafts marked with onPreview.
 */
export function filterDraftItems(sections: NavSection[]): NavSection[] {
  const isDev = process.env.NODE_ENV === "development"
  if (isDev) return sections

  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.isDraft || (PREVIEW && item.onPreview),
      ),
    }))
    .filter((section) => section.items.length > 0)
}

/**
 * Get items for search (excludes drafts in production)
 */
export function getSearchableItems(): {
  pages: NavItem[]
  components: NavItem[]
  effects: NavItem[]
  hooks: NavItem[]
} {
  const filtered = filterDraftItems(docsNavigation)
  const gettingStarted = filtered.find((s) => s.slug === "getting-started")
  const components = filtered.find((s) => s.slug === "components")
  const effects = filtered.find((s) => s.slug === "effects")
  const hooks = filtered.find((s) => s.slug === "hooks")

  return {
    pages: gettingStarted?.items || [],
    components: components?.items || [],
    effects: effects?.items || [],
    hooks: hooks?.items || [],
  }
}

/**
 * Get available components (not coming soon, not draft in production)
 */
export function getAvailableComponents(): NavItem[] {
  const isDev = process.env.NODE_ENV === "development"
  const components = docsNavigation.find((s) => s.slug === "components")
  if (!components) return []

  return components.items.filter((item) => {
    if (item.isComingSoon) return false
    if (item.isDraft && !isDev) return false
    return true
  })
}

/**
 * Get coming soon components
 */
export function getComingSoonComponents(): NavItem[] {
  const components = docsNavigation.find((s) => s.slug === "components")
  if (!components) return []

  return (
    filterDraftItems([components])[0]?.items.filter(
      (item) => item.isComingSoon,
    ) ?? []
  )
}

/**
 * Get all components for display (available + coming soon, filtered by env)
 */
export function getComponentsForDisplay(): {
  available: NavItem[]
  comingSoon: NavItem[]
} {
  return {
    available: getAvailableComponents(),
    comingSoon: getComingSoonComponents(),
  }
}

/**
 * Get prev/next navigation items for a given path
 * Returns undefined for prev if at the start, undefined for next if at the end
 */
export function getPrevNextNavigation(pathname: string): {
  prev: NavItem | undefined
  next: NavItem | undefined
} {
  // Get all navigable items (flatten sections, exclude coming soon)
  const allItems = filterDraftItems(docsNavigation)
    .flatMap((section) => section.items)
    .filter((item) => !item.isComingSoon)

  // Find current index
  const currentIndex = allItems.findIndex((item) => item.href === pathname)

  if (currentIndex === -1) {
    return { prev: undefined, next: undefined }
  }

  return {
    prev: currentIndex > 0 ? allItems[currentIndex - 1] : undefined,
    next:
      currentIndex < allItems.length - 1
        ? allItems[currentIndex + 1]
        : undefined,
  }
}
