/**
 * Block registry configuration for GooseUI Blocks
 *
 * Each block represents an individual UI pattern/component
 * that can be installed via the shadcn CLI.
 */

import type { Localized } from "@/i18n/dict"
import draftRegistry from "@/registry.drafts.json"
import { BLOCKS_ENABLED } from "./features"

export const BLOCKS_REGISTRY_BASE_URL = "https://gooseui.pro/r/blocks"

const draftBlockNames = new Set(
  draftRegistry.items
    .filter((item) => item.type === "registry:block")
    .map((item) => item.name),
)

export function isDraftBlock(slug: string): boolean {
  return draftBlockNames.has(slug)
}

export interface BlockItem {
  /** URL slug (e.g., "wallet-connect", "nft-card") */
  slug: string
  /** Display name */
  name: string
  /** Short description */
  description: Localized
  /** Category slug */
  category: string
  /** Preview image path */
  previewImage?: string
  /** Component source code (for preview) */
  sourceCode?: string
  /** Dependencies required */
  dependencies?: string[]
  /** Is this a featured block? */
  isFeatured?: boolean
  /** Is this new? */
  isNew?: boolean
  /** Coming soon? */
  isComingSoon?: boolean
  /** Id of the live block in `lib/blocks` (preview and code on the block page) */
  blockId?: string
}

/**
 * All registered blocks
 *
 * Add new blocks here as they are created.
 * The registry JSON files should be placed in public/r/blocks/{slug}.json
 */
export const BLOCK_ITEMS: BlockItem[] = [
  // Web3 blocks
  {
    slug: "wallet-connect",
    name: "Wallet Connect",
    description: {
      en: "Button with dropdown to connect crypto wallets (MetaMask, Coinbase, Trust)",
      ru: "Кнопка с выпадающим списком для подключения крипто-кошельков (MetaMask, Coinbase, Trust)",
    },
    category: "web3",
    isFeatured: true,
    isComingSoon: true,
  },
  {
    slug: "wallet-select-card",
    name: "Wallet Select Card",
    description: {
      en: "Card with wallet selection, search, and connect button",
      ru: "Карточка с выбором кошелька, поиском и кнопкой подключения",
    },
    category: "web3",
    isComingSoon: true,
  },
  {
    slug: "address-display",
    name: "Address Display",
    description: {
      en: "Truncated address display with copy to clipboard",
      ru: "Сокращённый адрес с копированием в буфер обмена",
    },
    category: "web3",
    isComingSoon: true,
  },
  {
    slug: "nft-card",
    name: "NFT Card",
    description: {
      en: "Card displaying NFT with image, title, price, and buy button",
      ru: "Карточка NFT с изображением, названием, ценой и кнопкой покупки",
    },
    category: "web3",
    isComingSoon: true,
  },
  {
    slug: "token-balance",
    name: "Token Balance",
    description: {
      en: "Display token balance with icon and value",
      ru: "Баланс токена с иконкой и значением",
    },
    category: "web3",
    isComingSoon: true,
  },
  {
    slug: "tap-coin",
    name: "Tap Coin",
    description: {
      en: "Tap-to-earn screen: 3D coin that tilts toward the tap, balance and energy",
      ru: "Экран tap-to-earn: 3D-монета наклоняется к тапу, баланс и энергия",
    },
    category: "web3",
    isNew: true,
    blockId: "web3-04",
  },
  {
    slug: "network-switcher",
    name: "Network Switcher",
    description: {
      en: "Dropdown to switch between blockchain networks",
      ru: "Выпадающий список для переключения между блокчейн-сетями",
    },
    category: "web3",
    isComingSoon: true,
  },

  // Dashboard blocks
  {
    slug: "stats-card",
    name: "Stats Card",
    description: {
      en: "Card with metric value, change percentage, and sparkline chart",
      ru: "Карточка со значением метрики, процентом изменения и спарклайном",
    },
    category: "dashboard",
    isFeatured: true,
    isComingSoon: true,
  },
  {
    slug: "price-card",
    name: "Price Card",
    description: {
      en: "Current price display with chart and period selector",
      ru: "Текущая цена с графиком и выбором периода",
    },
    category: "dashboard",
    isComingSoon: true,
  },
  {
    slug: "staking-card",
    name: "Staking Card",
    description: {
      en: "Staking metrics with APR and user count",
      ru: "Метрики стейкинга: APR и число пользователей",
    },
    category: "dashboard",
    isComingSoon: true,
  },
  {
    slug: "wallet-stats-card",
    name: "Wallet Stats Card",
    description: {
      en: "Compact wallet card with balance and change",
      ru: "Компактная карточка кошелька с балансом и изменением",
    },
    category: "dashboard",
    isComingSoon: true,
  },

  // Marketing blocks
  {
    slug: "promo-banner",
    name: "Promo Banner",
    description: {
      en: "Popup banner for promotions with countdown and marquee",
      ru: "Всплывающий промо-баннер с обратным отсчётом и бегущей строкой",
    },
    category: "marketing",
    isFeatured: true,
    isComingSoon: true,
  },
  {
    slug: "announcement-bar",
    name: "Announcement Bar",
    description: {
      en: "Top bar for site-wide announcements",
      ru: "Верхняя панель для объявлений на всём сайте",
    },
    category: "marketing",
    isComingSoon: true,
  },
  {
    slug: "price-tag",
    name: "Price Tag",
    description: {
      en: "Price display with original price strikethrough",
      ru: "Цена с зачёркнутой старой ценой",
    },
    category: "marketing",
    isComingSoon: true,
  },
  {
    slug: "countdown-timer",
    name: "Countdown Timer",
    description: {
      en: "Countdown to a specific date/time",
      ru: "Обратный отсчёт до заданной даты и времени",
    },
    category: "marketing",
    isComingSoon: true,
  },
  {
    slug: "marquee-banner",
    name: "Marquee Banner",
    description: {
      en: "Scrolling text banner for urgency messaging",
      ru: "Баннер с бегущей строкой для сообщений о срочности",
    },
    category: "marketing",
    isComingSoon: true,
  },
  {
    slug: "pricing-table",
    name: "Pricing Table",
    description: {
      en: "Plan cards with a monthly/yearly switch on radio inputs, no JavaScript",
      ru: "Карточки тарифов с переключателем «месяц/год» на радиокнопках, без JavaScript",
    },
    category: "marketing",
    isNew: true,
    blockId: "marketing-02",
  },

  // E-commerce blocks
  {
    slug: "product-card",
    name: "Product Card",
    description: {
      en: "Product display with image, title, price, and actions",
      ru: "Карточка товара с изображением, названием, ценой и действиями",
    },
    category: "e-commerce",
    isFeatured: true,
    isComingSoon: true,
  },
  {
    slug: "cart-item",
    name: "Cart Item",
    description: {
      en: "Shopping cart item with quantity controls",
      ru: "Товар в корзине с управлением количеством",
    },
    category: "e-commerce",
    isComingSoon: true,
  },
  {
    slug: "checkout-summary",
    name: "Checkout Summary",
    description: {
      en: "Order summary with totals and checkout button",
      ru: "Сводка заказа с итогами и кнопкой оформления",
    },
    category: "e-commerce",
    isComingSoon: true,
  },
  {
    slug: "pricing-card",
    name: "Pricing Card",
    description: {
      en: "Pricing tier card with features list and CTA",
      ru: "Карточка тарифа со списком возможностей и CTA",
    },
    category: "e-commerce",
    isComingSoon: true,
  },

  // Headers blocks (10)
  {
    slug: "header-simple",
    name: "Simple Header",
    description: {
      en: "Minimal header with logo and navigation links",
      ru: "Минималистичный хедер с логотипом и навигацией",
    },
    category: "headers",
    isFeatured: true,
    isNew: true,
  },
  {
    slug: "header-with-cta",
    name: "Header with CTA",
    description: {
      en: "Navigation with prominent call-to-action button",
      ru: "Навигация с заметной кнопкой призыва к действию",
    },
    category: "headers",
  },
  {
    slug: "navigation-menu",
    name: "Navigation Menu",
    description: {
      en: "Site header with dropdown lists of links and keyboard navigation",
      ru: "Шапка сайта с выпадающими списками ссылок и клавиатурным управлением",
    },
    category: "headers",
    blockId: "header-04",
  },
  {
    slug: "header-mega-menu",
    name: "Mega Menu Header",
    description: {
      en: "Header with full-width mega menu dropdowns",
      ru: "Хедер с мега-меню на всю ширину",
    },
    category: "headers",
    isNew: true,
    blockId: "header-05",
  },
  {
    slug: "header-morphing",
    name: "Morphing Header",
    description: {
      en: "Sticky header that shrinks on scroll with scroll-driven animations, no JavaScript",
      ru: "Липкий хедер, который сжимается при прокрутке на scroll-driven анимациях, без JavaScript",
    },
    category: "headers",
    isNew: true,
    blockId: "header-11",
  },
  {
    slug: "header-announcement",
    name: "Announcement Header",
    description: {
      en: "Dismissible announcement bar above a header with pill navigation, a ⌘K search button, favorites and a theme toggle",
      ru: "Закрываемая полоса объявления над хедером с навигацией-пилюлями, поиском по ⌘K, избранным и сменой темы",
    },
    category: "headers",
    isNew: true,
    blockId: "header-12",
  },
  {
    slug: "header-docs",
    name: "Docs Header",
    description: {
      en: "Documentation header with search, GitHub stars and a language switcher",
      ru: "Хедер документации с поиском, звёздами GitHub и выбором языка",
    },
    category: "headers",
    isNew: true,
    blockId: "header-13",
  },
  {
    slug: "header-floating",
    name: "Floating Header",
    description: {
      en: "Floating capsule header with a services dropdown and a call-to-action button with an arrow",
      ru: "Плавающий хедер-капсула с выпадающим меню услуг и кнопкой призыва к действию со стрелкой",
    },
    category: "headers",
    isNew: true,
    blockId: "header-14",
  },
  {
    slug: "header-portfolio",
    name: "Portfolio Header",
    description: {
      en: "Personal site header with an underlined active link, a résumé download, a language select and a theme toggle",
      ru: "Хедер личного сайта с подчёркнутым активным пунктом, скачиванием резюме, выбором языка и сменой темы",
    },
    category: "headers",
    isNew: true,
    blockId: "header-15",
  },
  {
    slug: "header-centered",
    name: "Centered Header",
    description: {
      en: "Minimal header with centered navigation and a theme toggle",
      ru: "Минималистичный хедер с навигацией по центру и сменой темы",
    },
    category: "headers",
    isNew: true,
    blockId: "header-16",
  },
  {
    slug: "header-capsule",
    name: "Capsule Header",
    description: {
      en: "Inverted capsule header for apps with many sections, a sign-in button and a settings key",
      ru: "Инвертированный хедер-капсула для приложений с большим числом разделов, кнопкой входа и клавишей настроек",
    },
    category: "headers",
    isNew: true,
    blockId: "header-17",
  },
  {
    slug: "header-game",
    name: "Game Header",
    description: {
      en: "Game header with a streak counter and a coin balance that opens a drawer",
      ru: "Игровой хедер со счётчиком серии и балансом монет, который открывает панель",
    },
    category: "headers",
    isNew: true,
    blockId: "header-18",
  },
  {
    slug: "header-shop",
    name: "Shop Header",
    description: {
      en: "Store header with uppercase navigation, a phone number and a cart with an item count",
      ru: "Хедер магазина с навигацией заглавными буквами, телефоном и корзиной со счётчиком товаров",
    },
    category: "headers",
    isNew: true,
    blockId: "header-19",
  },
  {
    slug: "header-two-tier",
    name: "Two-Tier Header",
    description: {
      en: "Two-row header with a promo countdown bar, search, contacts, a catalog button and dropdown navigation",
      ru: "Двухэтажный хедер с промо-полосой и обратным отсчётом, поиском, контактами, кнопкой каталога и выпадающей навигацией",
    },
    category: "headers",
    isNew: true,
    blockId: "header-20",
  },
  {
    slug: "header-newsroom",
    name: "Newsroom Header",
    description: {
      en: "Media header modelled on a news site: sections panel with article previews, formats and more panels, live search, animated theme toggle and a subscribe form",
      ru: "Хедер медиа в духе новостного сайта: панель разделов с превью статей, панели «Форматы» и «Ещё», живой поиск, анимированная смена темы и форма подписки",
    },
    category: "headers",
    isNew: true,
    blockId: "header-21",
  },
  {
    slug: "header-cobrand",
    name: "Co-Branded Header",
    description: {
      en: "Header with two logos side by side, secondary links and a primary call-to-action",
      ru: "Хедер с двумя логотипами рядом, второстепенными ссылками и главной кнопкой",
    },
    category: "headers",
    isNew: true,
    blockId: "header-22",
  },
  {
    slug: "header-search",
    name: "Header with Search",
    description: {
      en: "Navigation with integrated search input",
      ru: "Навигация со встроенным полем поиска",
    },
    category: "headers",
    isComingSoon: true,
  },
  {
    slug: "header-transparent",
    name: "Transparent Header",
    description: {
      en: "Overlay header for hero sections and landing pages",
      ru: "Прозрачный хедер поверх hero-секций и лендингов",
    },
    category: "headers",
    isComingSoon: true,
  },
  {
    slug: "header-sticky",
    name: "Sticky Header",
    description: {
      en: "Fixed header that stays on scroll with shrink effect",
      ru: "Фиксированный хедер, который остаётся при скролле и уменьшается",
    },
    category: "headers",
    isComingSoon: true,
  },
  {
    slug: "header-auth",
    name: "Header with Auth",
    description: {
      en: "Navigation with login/signup buttons and user menu",
      ru: "Навигация с кнопками входа и регистрации и меню пользователя",
    },
    category: "headers",
    isNew: true,
  },
  {
    slug: "header-mobile",
    name: "Mobile Header",
    description: {
      en: "Responsive header with hamburger menu and drawer",
      ru: "Адаптивный хедер с бургер-меню и боковой панелью",
    },
    category: "headers",
    isComingSoon: true,
  },
  {
    slug: "header-notification",
    name: "Header with Notifications",
    description: {
      en: "Navigation with notification bell and dropdown",
      ru: "Навигация с иконкой уведомлений и выпадающим списком",
    },
    category: "headers",
    isComingSoon: true,
  },

  // Footers blocks (8)
  {
    slug: "footer-simple",
    name: "Simple Footer",
    description: {
      en: "Minimal footer with logo, links, and copyright",
      ru: "Минималистичный футер с логотипом, ссылками и копирайтом",
    },
    category: "footers",
    isFeatured: true,
    isNew: true,
  },
  {
    slug: "footer-columns",
    name: "Multi-Column Footer",
    description: {
      en: "Footer with multiple link columns and sections",
      ru: "Футер с несколькими колонками ссылок и разделами",
    },
    category: "footers",
    isNew: true,
  },
  {
    slug: "footer-newsletter",
    name: "Footer with Newsletter",
    description: {
      en: "Footer with email subscription form",
      ru: "Футер с формой подписки по email",
    },
    category: "footers",
  },
  {
    slug: "footer-social",
    name: "Footer with Social",
    description: {
      en: "Footer focused on social media links and icons",
      ru: "Футер со ссылками и иконками соцсетей",
    },
    category: "footers",
    isComingSoon: true,
  },
  {
    slug: "footer-centered",
    name: "Centered Footer",
    description: {
      en: "Compact centered footer with minimal links",
      ru: "Компактный футер по центру с минимумом ссылок",
    },
    category: "footers",
    isComingSoon: true,
  },
  {
    slug: "footer-contact",
    name: "Footer with Contact",
    description: {
      en: "Footer with contact information and form",
      ru: "Футер с контактами и формой связи",
    },
    category: "footers",
    isComingSoon: true,
  },
  {
    slug: "footer-app-links",
    name: "Footer with App Links",
    description: {
      en: "Footer with app store download buttons",
      ru: "Футер с кнопками загрузки из магазинов приложений",
    },
    category: "footers",
    isComingSoon: true,
  },
  {
    slug: "footer-full",
    name: "Full Footer",
    description: {
      en: "Complete footer with all sections: links, newsletter, social, legal",
      ru: "Полный футер со всеми разделами: ссылки, рассылка, соцсети, юридическая информация",
    },
    category: "footers",
    isComingSoon: true,
  },

  // Features blocks
  {
    slug: "features-grid",
    name: "Features Grid",
    description: {
      en: "Six-column grid showcasing product features with icons",
      ru: "Сетка из шести колонок с иконками для показа возможностей продукта",
    },
    category: "features",
    isFeatured: true,
    isNew: true,
  },

  // Hero sections
  ...(BLOCKS_ENABLED
    ? [
        {
          slug: "hero-cover",
          blockId: "hero-15",
          name: "Hero Cover",
          category: "hero",
          description: {
            en: "Full-width photo with a title, two buttons and a row of facts.",
            ru: "Фото на всю ширину с заголовком, двумя кнопками и строкой фактов.",
          },
          isNew: true,
        },
        {
          slug: "price-list",
          blockId: "prices-01",
          name: "Price List",
          category: "prices",
          description: {
            en: "Menu or price list with groups, several prices per row and tabs for long lists.",
            ru: "Меню или прайс с разделами, несколькими ценами в строке и вкладками для длинных списков.",
          },
          isNew: true,
        },
        {
          slug: "team-grid",
          blockId: "team-01",
          name: "Team Grid",
          category: "team",
          description: {
            en: "People with roles and a booking link. Initials stand in for missing photos.",
            ru: "Карточки людей с ролью и ссылкой на запись. Вместо фото могут быть инициалы.",
          },
          isNew: true,
        },
        {
          slug: "locations",
          blockId: "locations-01",
          name: "Locations",
          category: "contacts",
          description: {
            en: "Addresses with opening hours and a live open or closed status.",
            ru: "Адреса с часами работы и отметкой «открыто» или «закрыто».",
          },
          isNew: true,
        },
        {
          slug: "story",
          blockId: "story-01",
          name: "Story",
          category: "content",
          description: {
            en: "Text with a list next to one large photo.",
            ru: "Текст со списком рядом с одной крупной фотографией.",
          },
          isNew: true,
        },
        {
          slug: "photo-gallery",
          blockId: "gallery-01",
          name: "Photo Gallery",
          category: "content",
          description: {
            en: "Photo mosaic with a full-screen viewer and arrow keys.",
            ru: "Мозаика из фото с просмотром на весь экран и управлением стрелками.",
          },
          isNew: true,
        },
        {
          slug: "reviews-grid",
          blockId: "reviews-01",
          name: "Reviews Grid",
          category: "reviews",
          description: {
            en: "Reviews with a rating and a required link to the original.",
            ru: "Отзывы с оценкой и обязательной ссылкой на оригинал.",
          },
          isNew: true,
        },
        {
          slug: "call-to-action",
          blockId: "cta-01",
          name: "Call to Action",
          category: "marketing",
          description: {
            en: "Panel in the primary color with one or two buttons and an optional photo.",
            ru: "Панель в основном цвете с одной или двумя кнопками. Можно добавить фото.",
          },
          isNew: true,
        },
        {
          slug: "collection-list",
          blockId: "dashboard-02",
          name: "Collection List",
          category: "dashboard",
          description: {
            en: "List of records built from the description of a collection: search, filters, columns, sorting, pages and bulk editing.",
            ru: "Список записей по описанию раздела: поиск, фильтры, столбцы, сортировка, страницы и правка нескольких записей сразу.",
          },
          isNew: true,
        },
        {
          slug: "record-form",
          blockId: "dashboard-03",
          name: "Record Form",
          category: "dashboard",
          description: {
            en: "Edit form built from the same description: tabs, groups, rows, drafts and a clear choice when two people edit at once.",
            ru: "Форма правки по тому же описанию: вкладки, группы, строки, черновики и понятный выбор, если запись правят двое.",
          },
          isNew: true,
        },
        {
          slug: "record-versions",
          blockId: "dashboard-04",
          name: "Record Versions",
          category: "dashboard",
          description: {
            en: "Versions of a record: the list, a comparison by fields and restoring.",
            ru: "Версии записи: список, сравнение по полям и возврат.",
          },
          isNew: true,
        },
        {
          slug: "hero-centered",
          blockId: "hero-16",
          name: "Hero Centered",
          category: "hero",
          description: {
            en: "Centered title with buttons and a wide screenshot below.",
            ru: "Заголовок по центру, кнопки и широкий скриншот снизу.",
          },
          isNew: true,
        },
        {
          slug: "feature-list",
          blockId: "benefits-01",
          name: "Feature List",
          category: "content",
          description: {
            en: "Reasons to choose you in plain columns with icons.",
            ru: "Преимущества в колонках с иконками, без рамок.",
          },
          isNew: true,
        },
        {
          slug: "feature-bento",
          blockId: "benefits-02",
          name: "Feature Bento",
          category: "content",
          description: {
            en: "Benefits in cells of different width, with or without photos.",
            ru: "Преимущества в ячейках разной ширины, с фото или без.",
          },
          isNew: true,
        },
        {
          slug: "steps",
          blockId: "steps-01",
          name: "Steps",
          category: "content",
          description: {
            en: "Numbered steps in a row or in a column next to the title.",
            ru: "Шаги по порядку: в ряд или столбцом рядом с заголовком.",
          },
          isNew: true,
        },
        {
          slug: "key-numbers",
          blockId: "numbers-01",
          name: "Key Numbers",
          category: "content",
          description: {
            en: "Two to four large numbers with captions.",
            ru: "От двух до четырёх крупных цифр с подписями.",
          },
          isNew: true,
        },
        {
          slug: "faq-split",
          blockId: "faq-02",
          name: "FAQ Split",
          category: "content",
          description: {
            en: "Questions next to the title and a button for those who need more.",
            ru: "Вопросы рядом с заголовком и кнопка для тех, кто не нашёл ответ.",
          },
          isNew: true,
        },
        {
          slug: "logo-row",
          blockId: "logos-01",
          name: "Logo Row",
          category: "marketing",
          description: {
            en: "Clients, partners or integrations in one row.",
            ru: "Клиенты, партнёры или интеграции в одну строку.",
          },
          isNew: true,
        },
        {
          slug: "plans",
          blockId: "plans-01",
          name: "Plans",
          category: "prices",
          description: {
            en: "One to four packages with a text price and a list of what is included.",
            ru: "От одного до четырёх пакетов с ценой и составом.",
          },
          isNew: true,
        },
        {
          slug: "contact-form",
          blockId: "contact-01",
          name: "Contact Form",
          category: "contacts",
          description: {
            en: "Request form with contacts, consent and sending to your address.",
            ru: "Форма заявки с контактами, согласием и отправкой на ваш адрес.",
          },
          isNew: true,
        },
        {
          slug: "hero-signup",
          blockId: "hero-17",
          name: "Hero Signup",
          category: "hero",
          description: {
            en: "Title with an e-mail field and a photo beside it.",
            ru: "Заголовок с полем для почты и фото рядом.",
          },
          isNew: true,
        },
        {
          slug: "hero-wide",
          blockId: "hero-18",
          name: "Hero Wide",
          category: "hero",
          description: {
            en: "Large title, text beside it and a panoramic photo below.",
            ru: "Крупный заголовок, текст рядом и панорамное фото снизу.",
          },
          isNew: true,
        },
        {
          slug: "feature-split",
          blockId: "benefits-03",
          name: "Feature Split",
          category: "content",
          description: {
            en: "Benefits in rows next to a title that stays in view.",
            ru: "Преимущества строками рядом с закреплённым заголовком.",
          },
          isNew: true,
        },
        {
          slug: "feature-photo",
          blockId: "benefits-04",
          name: "Feature Photo",
          category: "content",
          description: {
            en: "One large photo with a list of benefits beside it.",
            ru: "Одно крупное фото и список преимуществ рядом.",
          },
          isNew: true,
        },
        {
          slug: "feature-table",
          blockId: "benefits-05",
          name: "Feature Table",
          category: "content",
          description: {
            en: "Many short benefits in one frame with thin lines.",
            ru: "Много коротких преимуществ в одной рамке с тонкими линиями.",
          },
          isNew: true,
        },
        {
          slug: "step-cards",
          blockId: "steps-02",
          name: "Step Cards",
          category: "content",
          description: {
            en: "Steps as cards with a large number.",
            ru: "Шаги карточками с крупным номером.",
          },
          isNew: true,
        },
        {
          slug: "step-timeline",
          blockId: "steps-03",
          name: "Step Timeline",
          category: "content",
          description: {
            en: "Steps along a vertical line with a time for each.",
            ru: "Шаги вдоль вертикальной линии, у каждого своё время.",
          },
          isNew: true,
        },
        {
          slug: "numbers-panel",
          blockId: "numbers-02",
          name: "Numbers Panel",
          category: "content",
          description: {
            en: "Numbers in one frame, split by lines.",
            ru: "Цифры в одной рамке, разделены линиями.",
          },
          isNew: true,
        },
        {
          slug: "numbers-beside",
          blockId: "numbers-03",
          name: "Numbers Beside",
          category: "content",
          description: {
            en: "Text on the left and numbers on the right.",
            ru: "Текст слева, цифры справа.",
          },
          isNew: true,
        },
        {
          slug: "logo-grid",
          blockId: "logos-02",
          name: "Logo Grid",
          category: "marketing",
          description: {
            en: "Logos in equal cells split by thin lines.",
            ru: "Логотипы в одинаковых ячейках с тонкими линиями.",
          },
          isNew: true,
        },
        {
          slug: "logo-marquee",
          blockId: "logos-03",
          name: "Logo Marquee",
          category: "marketing",
          description: {
            en: "Logos in a slow moving row with a pause switch.",
            ru: "Логотипы в медленной бегущей строке, её можно остановить.",
          },
          isNew: true,
        },
        {
          slug: "plan-picker",
          blockId: "plans-02",
          name: "Plan Picker",
          category: "prices",
          description: {
            en: "Pick a package on the left and see what is inside on the right.",
            ru: "Слева выбирают пакет, справа видно, что в него входит.",
          },
          isNew: true,
        },
        {
          slug: "plan-rows",
          blockId: "plans-03",
          name: "Plan Rows",
          category: "prices",
          description: {
            en: "Every package takes a full row with its price on the right.",
            ru: "Каждый пакет занимает целую строку, цена справа.",
          },
          isNew: true,
        },
        {
          slug: "price-cards",
          blockId: "prices-02",
          name: "Price Cards",
          category: "prices",
          description: {
            en: "Menu or catalog with a photo of every item.",
            ru: "Меню или каталог с фото каждой позиции.",
          },
          isNew: true,
        },
        {
          slug: "price-table",
          blockId: "prices-03",
          name: "Price Table",
          category: "prices",
          description: {
            en: "Table with a row per service and a column per size.",
            ru: "Таблица: услуги в строках, размеры в столбцах.",
          },
          isNew: true,
        },
        {
          slug: "faq-columns",
          blockId: "faq-03",
          name: "FAQ Columns",
          category: "content",
          description: {
            en: "Short answers in two columns, always open.",
            ru: "Короткие ответы в две колонки, всегда открыты.",
          },
          isNew: true,
        },
        {
          slug: "faq-cards",
          blockId: "faq-04",
          name: "FAQ Cards",
          category: "content",
          description: {
            en: "Centered questions, each in its own card.",
            ru: "Вопросы по центру, каждый в своей карточке.",
          },
          isNew: true,
        },
        {
          slug: "contact-cards",
          blockId: "contact-02",
          name: "Contact Cards",
          category: "contacts",
          description: {
            en: "Phone, e-mail, chats and address without a form.",
            ru: "Телефон, почта, мессенджеры и адрес, без формы.",
          },
          isNew: true,
        },
        {
          slug: "contact-photo",
          blockId: "contact-03",
          name: "Contact Photo",
          category: "contacts",
          description: {
            en: "Request form on top of a photo of your place.",
            ru: "Форма заявки поверх фото вашего места.",
          },
          isNew: true,
        },
        {
          slug: "location-list",
          blockId: "locations-02",
          name: "Location List",
          category: "contacts",
          description: {
            en: "Compact list of addresses next to the title.",
            ru: "Компактный список адресов рядом с заголовком.",
          },
          isNew: true,
        },
        {
          slug: "location-map",
          blockId: "locations-03",
          name: "Location Map",
          category: "contacts",
          description: {
            en: "Pick an address and see it on a map.",
            ru: "Выбираете адрес и видите его на карте.",
          },
          isNew: true,
        },
        {
          slug: "team-list",
          blockId: "team-02",
          name: "Team List",
          category: "team",
          description: {
            en: "People in rows next to the title.",
            ru: "Люди строками рядом с заголовком.",
          },
          isNew: true,
        },
        {
          slug: "team-portraits",
          blockId: "team-03",
          name: "Team Portraits",
          category: "team",
          description: {
            en: "Wide cards with a portrait on the left.",
            ru: "Широкие карточки с портретом слева.",
          },
          isNew: true,
        },
        {
          slug: "review-slider",
          blockId: "reviews-02",
          name: "Review Slider",
          category: "reviews",
          description: {
            en: "One large quote at a time with arrows and swipe.",
            ru: "Одна крупная цитата, остальные листаются стрелками или пальцем.",
          },
          isNew: true,
        },
        {
          slug: "review-columns",
          blockId: "reviews-03",
          name: "Review Columns",
          category: "reviews",
          description: {
            en: "Quotes of any length in columns without boxes.",
            ru: "Цитаты любой длины в колонках, без рамок.",
          },
          isNew: true,
        },
        {
          slug: "story-wide",
          blockId: "story-02",
          name: "Story Wide",
          category: "content",
          description: {
            en: "Title, text beside it and a wide photo below.",
            ru: "Заголовок, текст рядом и широкое фото снизу.",
          },
          isNew: true,
        },
        {
          slug: "story-panel",
          blockId: "story-03",
          name: "Story Panel",
          category: "content",
          description: {
            en: "Text in a tinted panel with a photo to its edge.",
            ru: "Текст на цветной панели, фото до самого края.",
          },
          isNew: true,
        },
        {
          slug: "gallery-captions",
          blockId: "gallery-02",
          name: "Gallery Captions",
          category: "content",
          description: {
            en: "Equal photos with captions, all on the page.",
            ru: "Одинаковые фото с подписями, все сразу на странице.",
          },
          isNew: true,
        },
        {
          slug: "gallery-strip",
          blockId: "gallery-03",
          name: "Gallery Strip",
          category: "content",
          description: {
            en: "Photos of one height in a row that scrolls sideways.",
            ru: "Фото одной высоты в ряд, листаются вбок.",
          },
          isNew: true,
        },
        {
          slug: "cta-bar",
          blockId: "cta-02",
          name: "CTA Bar",
          category: "marketing",
          description: {
            en: "A quiet line with a button.",
            ru: "Спокойная полоса с кнопкой.",
          },
          isNew: true,
        },
        {
          slug: "cta-signup",
          blockId: "cta-03",
          name: "CTA Signup",
          category: "marketing",
          description: {
            en: "Panel that collects e-mail addresses.",
            ru: "Панель для сбора адресов почты.",
          },
          isNew: true,
        },
        {
          slug: "footer-contacts",
          blockId: "footer-04",
          name: "Footer Contacts",
          category: "footers",
          description: {
            en: "Footer with a large phone, address and opening hours.",
            ru: "Подвал с крупным телефоном, адресом и часами работы.",
          },
          isNew: true,
        },
        {
          slug: "footer-line",
          blockId: "footer-05",
          name: "Footer Line",
          category: "footers",
          description: {
            en: "The smallest footer, in one line.",
            ru: "Самый маленький подвал, в одну строку.",
          },
          isNew: true,
        },
      ]
    : []),
  {
    slug: "hero-simple",
    name: "Simple Hero",
    description: {
      en: "Centered hero with headline, description, and CTA buttons",
      ru: "Hero по центру с заголовком, описанием и CTA-кнопками",
    },
    category: "hero",
    isFeatured: true,
    isComingSoon: true,
  },
  {
    slug: "hero-with-image",
    name: "Hero with Image",
    description: {
      en: "Hero section with side image or illustration",
      ru: "Hero-секция с изображением или иллюстрацией сбоку",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-split",
    name: "Split Hero",
    description: {
      en: "Two-column hero with content and visual",
      ru: "Hero в две колонки: контент и визуал",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-video",
    name: "Hero with Video",
    description: {
      en: "Hero with background or embedded video",
      ru: "Hero с фоновым или встроенным видео",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-with-form",
    name: "Hero with Form",
    description: {
      en: "Hero with integrated signup or contact form",
      ru: "Hero со встроенной формой регистрации или обратной связи",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-stats",
    name: "Hero with Stats",
    description: {
      en: "Hero showcasing key metrics and numbers",
      ru: "Hero с ключевыми метриками и цифрами",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-features",
    name: "Hero with Features",
    description: {
      en: "Hero with feature highlights and icons",
      ru: "Hero с выделенными возможностями и иконками",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-gradient",
    name: "Gradient Hero",
    description: {
      en: "Hero with animated gradient background",
      ru: "Hero с анимированным градиентным фоном",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-animated",
    name: "Animated Hero",
    description: {
      en: "Hero with text animations and motion effects",
      ru: "Hero с анимацией текста и эффектами движения",
    },
    category: "hero",
    isComingSoon: true,
  },
  {
    slug: "hero-logo-cloud",
    name: "Hero with Logo Cloud",
    description: {
      en: "Hero with partner/client logos below CTA",
      ru: "Hero с логотипами партнёров и клиентов под CTA",
    },
    category: "hero",
    isComingSoon: true,
  },
]

/**
 * Get block by slug
 */
export function getBlock(slug: string): BlockItem | undefined {
  return BLOCK_ITEMS.find((b) => b.slug === slug)
}

/**
 * Get blocks by category
 */
export function getBlocksByCategory(category: string): BlockItem[] {
  return BLOCK_ITEMS.filter((b) => b.category === category)
}

/**
 * Get featured blocks
 */
export function getFeaturedBlocks(): BlockItem[] {
  return BLOCK_ITEMS.filter((b) => b.isFeatured)
}

/**
 * Get available blocks (not coming soon)
 */
export function getAvailableBlocks(): BlockItem[] {
  return BLOCK_ITEMS.filter((b) => !b.isComingSoon)
}

/**
 * Get registry URL for a block
 */
export function getBlockRegistryUrl(slug: string): string {
  return `${BLOCKS_REGISTRY_BASE_URL}/${slug}.json`
}

/**
 * Count blocks in a category
 */
export function countBlocksInCategory(category: string): number {
  return getBlocksByCategory(category).length
}

/**
 * Count available blocks in a category (not coming soon)
 */
export function countAvailableBlocksInCategory(category: string): number {
  return BLOCK_ITEMS.filter((b) => b.category === category && !b.isComingSoon)
    .length
}

/**
 * Check if we're in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development"
}

/**
 * Get blocks for display (respects dev/prod mode)
 * In production: only shows available blocks (not coming soon)
 * In development: shows all blocks including coming soon
 */
export function getDisplayBlocks(): BlockItem[] {
  if (isDevelopment()) {
    return BLOCK_ITEMS
  }
  return getAvailableBlocks()
}

/**
 * Get blocks by category for display (respects dev/prod mode)
 */
export function getDisplayBlocksByCategory(category: string): BlockItem[] {
  const blocks = getBlocksByCategory(category)
  if (isDevelopment()) {
    return blocks
  }
  return blocks.filter((b) => !b.isComingSoon)
}
