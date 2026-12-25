/**
 * Block metadata registry for GooseUI Blocks
 *
 * Each entry represents a UI block that can be:
 * - Previewed in the documentation
 * - Installed via shadcn CLI
 * - Copied directly from the code view
 */

import { BLOCKS_ENABLED } from "../config/features"
import type { BlockMetadata } from "./declarations"

/**
 * All registered blocks metadata
 *
 * Naming convention: {category}-{number} (e.g., "header-01", "stats-01")
 */
export const blocksMetadata: BlockMetadata[] = [
  // ===== HEADERS =====
  {
    id: "header-01",
    category: "headers",
    name: "Simple Header",
    description: {
      en: "Minimal header with logo and navigation links",
      ru: "Минималистичный хедер с логотипом и навигацией",
    },
    type: "file",
    iframeHeight: 80,
    isFeatured: true,
    isNew: true,
  },
  {
    id: "header-02",
    category: "headers",
    name: "Header with CTA",
    description: {
      en: "Navigation with prominent call-to-action button",
      ru: "Навигация с заметной кнопкой призыва к действию",
    },
    type: "file",
    iframeHeight: 80,
    isNew: true,
  },
  {
    id: "header-03",
    category: "headers",
    name: "Header with Auth",
    description: {
      en: "Navigation with login/signup buttons and user menu",
      ru: "Навигация с кнопками входа и регистрации и меню пользователя",
    },
    type: "file",
    iframeHeight: 80,
    isNew: true,
  },
  {
    id: "header-04",
    category: "headers",
    name: "Navigation Menu",
    description: {
      en: "Site header with dropdown lists of links and keyboard navigation",
      ru: "Шапка сайта с выпадающими списками ссылок и клавиатурным управлением",
    },
    type: "file",
    iframeHeight: 260,
  },
  {
    id: "header-05",
    category: "headers",
    name: "Mega Menu Header",
    description: {
      en: "Header with full-width mega menu dropdowns",
      ru: "Хедер с мега-меню на всю ширину",
    },
    type: "file",
    iframeHeight: 440,
    isNew: true,
    dependencies: ["@gooseui/mega-menu", "@gooseui/button"],
  },
  {
    id: "header-11",
    category: "headers",
    name: "Morphing Header",
    description: {
      en: "Sticky header that shrinks on scroll with scroll-driven animations, no JavaScript",
      ru: "Липкий хедер, который сжимается при прокрутке на scroll-driven анимациях, без JavaScript",
    },
    type: "file",
    iframeHeight: 420,
    isNew: true,
    dependencies: ["@gooseui/morphing-header", "@gooseui/button"],
  },
  {
    id: "header-12",
    category: "headers",
    name: "Announcement Header",
    description: {
      en: "Dismissible announcement bar above a header with pill navigation, a ⌘K search button, favorites and a theme toggle",
      ru: "Закрываемая полоса объявления над хедером с навигацией-пилюлями, поиском по ⌘K, избранным и сменой темы",
    },
    type: "file",
    iframeHeight: 520,
    isNew: true,
    dependencies: [
      "@gooseui/dialog",
      "@gooseui/dropdown-menu",
      "@gooseui/kbd",
      "@gooseui/sheet",
      "@gooseui/theme-toggle",
    ],
  },
  {
    id: "header-13",
    category: "headers",
    name: "Docs Header",
    description: {
      en: "Documentation header with search, GitHub stars and a language switcher",
      ru: "Хедер документации с поиском, звёздами GitHub и выбором языка",
    },
    type: "file",
    iframeHeight: 560,
    isNew: true,
    dependencies: [
      "@gooseui/search-panel",
      "@gooseui/sheet",
      "@gooseui/kbd",
      "@gooseui/github-stars",
      "@gooseui/language-switcher",
    ],
  },
  {
    id: "header-14",
    category: "headers",
    name: "Floating Header",
    description: {
      en: "Floating capsule header with a services dropdown and a call-to-action button with an arrow",
      ru: "Плавающий хедер-капсула с выпадающим меню услуг и кнопкой призыва к действию со стрелкой",
    },
    type: "file",
    iframeHeight: 420,
    isNew: true,
    dependencies: ["@gooseui/navigation-menu", "@gooseui/burger-button"],
  },
  {
    id: "header-15",
    category: "headers",
    name: "Portfolio Header",
    description: {
      en: "Personal site header with an underlined active link, a résumé download, a language select and a theme toggle",
      ru: "Хедер личного сайта с подчёркнутым активным пунктом, скачиванием резюме, выбором языка и сменой темы",
    },
    type: "file",
    iframeHeight: 380,
    isNew: true,
    dependencies: [
      "@gooseui/language-switcher",
      "@gooseui/theme-toggle",
      "@gooseui/sheet",
    ],
  },
  {
    id: "header-16",
    category: "headers",
    name: "Centered Header",
    description: {
      en: "Minimal header with centered navigation and a theme toggle",
      ru: "Минималистичный хедер с навигацией по центру и сменой темы",
    },
    type: "file",
    iframeHeight: 220,
    isNew: true,
    dependencies: ["@gooseui/sheet", "@gooseui/theme-toggle"],
  },
  {
    id: "header-17",
    category: "headers",
    name: "Capsule Header",
    description: {
      en: "Inverted capsule header for apps with many sections, a sign-in button and a settings key",
      ru: "Инвертированный хедер-капсула для приложений с большим числом разделов, кнопкой входа и клавишей настроек",
    },
    type: "file",
    iframeHeight: 420,
    isNew: true,
    dependencies: [
      "@gooseui/popover",
      "@gooseui/burger-button",
      "@gooseui/switch",
    ],
  },
  {
    id: "header-18",
    category: "headers",
    name: "Game Header",
    description: {
      en: "Game header with a streak counter and a coin balance that opens a drawer",
      ru: "Игровой хедер со счётчиком серии и балансом монет, который открывает панель",
    },
    type: "file",
    iframeHeight: 640,
    isNew: true,
    dependencies: ["@gooseui/drawer"],
  },
  {
    id: "header-19",
    category: "headers",
    name: "Shop Header",
    description: {
      en: "Store header with uppercase navigation, a phone number and a cart with an item count",
      ru: "Хедер магазина с навигацией заглавными буквами, телефоном и корзиной со счётчиком товаров",
    },
    type: "file",
    iframeHeight: 420,
    isNew: true,
    dependencies: ["@gooseui/sheet"],
  },
  {
    id: "header-20",
    category: "headers",
    name: "Two-Tier Header",
    description: {
      en: "Two-row header with a promo countdown bar, search, contacts, a catalog button and dropdown navigation",
      ru: "Двухэтажный хедер с промо-полосой и обратным отсчётом, поиском, контактами, кнопкой каталога и выпадающей навигацией",
    },
    type: "file",
    iframeHeight: 520,
    isNew: true,
    dependencies: [
      "@gooseui/mega-menu",
      "@gooseui/dropdown-menu",
      "@gooseui/sheet",
      "@gooseui/sliding-number",
    ],
  },
  {
    id: "header-21",
    category: "headers",
    name: "Newsroom Header",
    description: {
      en: "Media header modelled on a news site: sections panel with article previews, formats and more panels, live search, animated theme toggle and a subscribe form",
      ru: "Хедер медиа в духе новостного сайта: панель разделов с превью статей, панели «Форматы» и «Ещё», живой поиск, анимированная смена темы и форма подписки",
    },
    type: "file",
    iframeHeight: 520,
    isNew: true,
    dependencies: [
      "@gooseui/dialog",
      "@gooseui/sheet",
      "@gooseui/popover",
      "@gooseui/drawer",
      "@gooseui/checkbox",
    ],
  },
  {
    id: "header-22",
    category: "headers",
    name: "Co-Branded Header",
    description: {
      en: "Header with two logos side by side, secondary links and a primary call-to-action",
      ru: "Хедер с двумя логотипами рядом, второстепенными ссылками и главной кнопкой",
    },
    type: "file",
    iframeHeight: 140,
    isNew: true,
    dependencies: ["@gooseui/burger-button"],
  },
  {
    id: "header-06",
    category: "headers",
    name: "Header with Search",
    description: {
      en: "Navigation with integrated search input",
      ru: "Навигация со встроенным полем поиска",
    },
    type: "file",
    iframeHeight: 80,
    isComingSoon: true,
  },
  {
    id: "header-07",
    category: "headers",
    name: "Transparent Header",
    description: {
      en: "Overlay header for hero sections and landing pages",
      ru: "Прозрачный хедер поверх hero-секций и лендингов",
    },
    type: "file",
    iframeHeight: 400,
    isComingSoon: true,
  },
  {
    id: "header-08",
    category: "headers",
    name: "Sticky Header",
    description: {
      en: "Fixed header that stays on scroll with shrink effect",
      ru: "Фиксированный хедер, который остаётся при скролле и уменьшается",
    },
    type: "file",
    iframeHeight: 200,
    isComingSoon: true,
  },
  {
    id: "header-09",
    category: "headers",
    name: "Mobile Header",
    description: {
      en: "Responsive header with hamburger menu and drawer",
      ru: "Адаптивный хедер с бургер-меню и боковой панелью",
    },
    type: "file",
    iframeHeight: 80,
    isComingSoon: true,
  },
  {
    id: "header-10",
    category: "headers",
    name: "Header with Notifications",
    description: {
      en: "Navigation with notification bell and dropdown",
      ru: "Навигация с иконкой уведомлений и выпадающим списком",
    },
    type: "file",
    iframeHeight: 80,
    isComingSoon: true,
  },

  // ===== FOOTERS =====
  {
    id: "footer-01",
    category: "footers",
    name: "Simple Footer",
    description: {
      en: "Minimal footer with logo, links, and copyright",
      ru: "Минималистичный футер с логотипом, ссылками и копирайтом",
    },
    type: "file",
    iframeHeight: 100,
    isFeatured: true,
    isNew: true,
  },
  {
    id: "footer-02",
    category: "footers",
    name: "Multi-Column Footer",
    description: {
      en: "Footer with multiple link columns and sections",
      ru: "Футер с несколькими колонками ссылок и разделами",
    },
    type: "file",
    iframeHeight: 400,
    isNew: true,
  },
  {
    id: "footer-03",
    category: "footers",
    name: "Footer with Newsletter",
    description: {
      en: "Footer with email subscription form",
      ru: "Футер с формой подписки по email",
    },
    type: "file",
    iframeHeight: 350,
    isNew: true,
  },
  {
    id: "footer-09",
    category: "footers",
    name: "Footer with Social",
    description: {
      en: "Footer focused on social media links and icons",
      ru: "Футер со ссылками и иконками соцсетей",
    },
    type: "file",
    iframeHeight: 200,
    isComingSoon: true,
  },
  {
    id: "footer-10",
    category: "footers",
    name: "Centered Footer",
    description: {
      en: "Compact centered footer with minimal links",
      ru: "Компактный футер по центру с минимумом ссылок",
    },
    type: "file",
    iframeHeight: 150,
    isComingSoon: true,
  },
  {
    id: "footer-06",
    category: "footers",
    name: "Footer with Contact",
    description: {
      en: "Footer with contact information and form",
      ru: "Футер с контактами и формой связи",
    },
    type: "file",
    iframeHeight: 400,
    isComingSoon: true,
  },
  {
    id: "footer-07",
    category: "footers",
    name: "Footer with App Links",
    description: {
      en: "Footer with app store download buttons",
      ru: "Футер с кнопками загрузки из магазинов приложений",
    },
    type: "file",
    iframeHeight: 250,
    isComingSoon: true,
  },
  {
    id: "footer-08",
    category: "footers",
    name: "Full Footer",
    description: {
      en: "Complete footer with all sections: links, newsletter, social, legal",
      ru: "Полный футер со всеми разделами: ссылки, рассылка, соцсети, юридическая информация",
    },
    type: "file",
    iframeHeight: 500,
    isComingSoon: true,
  },

  // ===== HERO SECTIONS =====
  ...(BLOCKS_ENABLED
    ? [
        {
          id: "dashboard-02",
          name: "Collection List",
          category: "dashboard",
          description: {
            en: "List of records built from the description of a collection: search, filters, columns, sorting, pages and bulk editing.",
            ru: "Список записей по описанию раздела: поиск, фильтры, столбцы, сортировка, страницы и правка нескольких записей сразу.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "dashboard-03",
          name: "Record Form",
          category: "dashboard",
          description: {
            en: "Edit form built from the same description: tabs, groups, rows, drafts and a clear choice when two people edit at once.",
            ru: "Форма правки по тому же описанию: вкладки, группы, строки, черновики и понятный выбор, если запись правят двое.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "dashboard-04",
          name: "Record Versions",
          category: "dashboard",
          description: {
            en: "Versions of a record: the list, a comparison by fields and restoring.",
            ru: "Версии записи: список, сравнение по полям и возврат.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "hero-15",
          name: "Hero Cover",
          category: "hero",
          description: {
            en: "Full-width photo with a title, two buttons and a row of facts.",
            ru: "Фото на всю ширину с заголовком, двумя кнопками и строкой фактов.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "prices-01",
          name: "Price List",
          category: "prices",
          description: {
            en: "Menu or price list with groups, several prices per row and tabs for long lists.",
            ru: "Меню или прайс с разделами, несколькими ценами в строке и вкладками для длинных списков.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "team-01",
          name: "Team Grid",
          category: "team",
          description: {
            en: "People with roles and a booking link. Initials stand in for missing photos.",
            ru: "Карточки людей с ролью и ссылкой на запись. Вместо фото могут быть инициалы.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "locations-01",
          name: "Locations",
          category: "contacts",
          description: {
            en: "Addresses with opening hours and a live open or closed status.",
            ru: "Адреса с часами работы и отметкой «открыто» или «закрыто».",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "story-01",
          name: "Story",
          category: "content",
          description: {
            en: "Text with a list next to one large photo.",
            ru: "Текст со списком рядом с одной крупной фотографией.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "gallery-01",
          name: "Photo Gallery",
          category: "content",
          description: {
            en: "Photo mosaic with a full-screen viewer and arrow keys.",
            ru: "Мозаика из фото с просмотром на весь экран и управлением стрелками.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "reviews-01",
          name: "Reviews Grid",
          category: "reviews",
          description: {
            en: "Reviews with a rating and a required link to the original.",
            ru: "Отзывы с оценкой и обязательной ссылкой на оригинал.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "cta-01",
          name: "Call to Action",
          category: "marketing",
          description: {
            en: "Panel in the primary color with one or two buttons and an optional photo.",
            ru: "Панель в основном цвете с одной или двумя кнопками. Можно добавить фото.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "hero-16",
          name: "Hero Centered",
          category: "hero",
          description: {
            en: "Centered title with buttons and a wide screenshot below.",
            ru: "Заголовок по центру, кнопки и широкий скриншот снизу.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "benefits-01",
          name: "Feature List",
          category: "content",
          description: {
            en: "Reasons to choose you in plain columns with icons.",
            ru: "Преимущества в колонках с иконками, без рамок.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "benefits-02",
          name: "Feature Bento",
          category: "content",
          description: {
            en: "Benefits in cells of different width, with or without photos.",
            ru: "Преимущества в ячейках разной ширины, с фото или без.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "steps-01",
          name: "Steps",
          category: "content",
          description: {
            en: "Numbered steps in a row or in a column next to the title.",
            ru: "Шаги по порядку: в ряд или столбцом рядом с заголовком.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "numbers-01",
          name: "Key Numbers",
          category: "content",
          description: {
            en: "Two to four large numbers with captions.",
            ru: "От двух до четырёх крупных цифр с подписями.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "faq-02",
          name: "FAQ Split",
          category: "content",
          description: {
            en: "Questions next to the title and a button for those who need more.",
            ru: "Вопросы рядом с заголовком и кнопка для тех, кто не нашёл ответ.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "logos-01",
          name: "Logo Row",
          category: "marketing",
          description: {
            en: "Clients, partners or integrations in one row.",
            ru: "Клиенты, партнёры или интеграции в одну строку.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "plans-01",
          name: "Plans",
          category: "prices",
          description: {
            en: "One to four packages with a text price and a list of what is included.",
            ru: "От одного до четырёх пакетов с ценой и составом.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "contact-01",
          name: "Contact Form",
          category: "contacts",
          description: {
            en: "Request form with contacts, consent and sending to your address.",
            ru: "Форма заявки с контактами, согласием и отправкой на ваш адрес.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "hero-17",
          name: "Hero Signup",
          category: "hero",
          description: {
            en: "Title with an e-mail field and a photo beside it.",
            ru: "Заголовок с полем для почты и фото рядом.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "hero-18",
          name: "Hero Wide",
          category: "hero",
          description: {
            en: "Large title, text beside it and a panoramic photo below.",
            ru: "Крупный заголовок, текст рядом и панорамное фото снизу.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "benefits-03",
          name: "Feature Split",
          category: "content",
          description: {
            en: "Benefits in rows next to a title that stays in view.",
            ru: "Преимущества строками рядом с закреплённым заголовком.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "benefits-04",
          name: "Feature Photo",
          category: "content",
          description: {
            en: "One large photo with a list of benefits beside it.",
            ru: "Одно крупное фото и список преимуществ рядом.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "benefits-05",
          name: "Feature Table",
          category: "content",
          description: {
            en: "Many short benefits in one frame with thin lines.",
            ru: "Много коротких преимуществ в одной рамке с тонкими линиями.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "steps-02",
          name: "Step Cards",
          category: "content",
          description: {
            en: "Steps as cards with a large number.",
            ru: "Шаги карточками с крупным номером.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "steps-03",
          name: "Step Timeline",
          category: "content",
          description: {
            en: "Steps along a vertical line with a time for each.",
            ru: "Шаги вдоль вертикальной линии, у каждого своё время.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "numbers-02",
          name: "Numbers Panel",
          category: "content",
          description: {
            en: "Numbers in one frame, split by lines.",
            ru: "Цифры в одной рамке, разделены линиями.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "numbers-03",
          name: "Numbers Beside",
          category: "content",
          description: {
            en: "Text on the left and numbers on the right.",
            ru: "Текст слева, цифры справа.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "logos-02",
          name: "Logo Grid",
          category: "marketing",
          description: {
            en: "Logos in equal cells split by thin lines.",
            ru: "Логотипы в одинаковых ячейках с тонкими линиями.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "logos-03",
          name: "Logo Marquee",
          category: "marketing",
          description: {
            en: "Logos in a slow moving row with a pause switch.",
            ru: "Логотипы в медленной бегущей строке, её можно остановить.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "plans-02",
          name: "Plan Picker",
          category: "prices",
          description: {
            en: "Pick a package on the left and see what is inside on the right.",
            ru: "Слева выбирают пакет, справа видно, что в него входит.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "plans-03",
          name: "Plan Rows",
          category: "prices",
          description: {
            en: "Every package takes a full row with its price on the right.",
            ru: "Каждый пакет занимает целую строку, цена справа.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "prices-02",
          name: "Price Cards",
          category: "prices",
          description: {
            en: "Menu or catalog with a photo of every item.",
            ru: "Меню или каталог с фото каждой позиции.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "prices-03",
          name: "Price Table",
          category: "prices",
          description: {
            en: "Table with a row per service and a column per size.",
            ru: "Таблица: услуги в строках, размеры в столбцах.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "faq-03",
          name: "FAQ Columns",
          category: "content",
          description: {
            en: "Short answers in two columns, always open.",
            ru: "Короткие ответы в две колонки, всегда открыты.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "faq-04",
          name: "FAQ Cards",
          category: "content",
          description: {
            en: "Centered questions, each in its own card.",
            ru: "Вопросы по центру, каждый в своей карточке.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "contact-02",
          name: "Contact Cards",
          category: "contacts",
          description: {
            en: "Phone, e-mail, chats and address without a form.",
            ru: "Телефон, почта, мессенджеры и адрес, без формы.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "contact-03",
          name: "Contact Photo",
          category: "contacts",
          description: {
            en: "Request form on top of a photo of your place.",
            ru: "Форма заявки поверх фото вашего места.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "locations-02",
          name: "Location List",
          category: "contacts",
          description: {
            en: "Compact list of addresses next to the title.",
            ru: "Компактный список адресов рядом с заголовком.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "locations-03",
          name: "Location Map",
          category: "contacts",
          description: {
            en: "Pick an address and see it on a map.",
            ru: "Выбираете адрес и видите его на карте.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "team-02",
          name: "Team List",
          category: "team",
          description: {
            en: "People in rows next to the title.",
            ru: "Люди строками рядом с заголовком.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "team-03",
          name: "Team Portraits",
          category: "team",
          description: {
            en: "Wide cards with a portrait on the left.",
            ru: "Широкие карточки с портретом слева.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "reviews-02",
          name: "Review Slider",
          category: "reviews",
          description: {
            en: "One large quote at a time with arrows and swipe.",
            ru: "Одна крупная цитата, остальные листаются стрелками или пальцем.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "reviews-03",
          name: "Review Columns",
          category: "reviews",
          description: {
            en: "Quotes of any length in columns without boxes.",
            ru: "Цитаты любой длины в колонках, без рамок.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "story-02",
          name: "Story Wide",
          category: "content",
          description: {
            en: "Title, text beside it and a wide photo below.",
            ru: "Заголовок, текст рядом и широкое фото снизу.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "story-03",
          name: "Story Panel",
          category: "content",
          description: {
            en: "Text in a tinted panel with a photo to its edge.",
            ru: "Текст на цветной панели, фото до самого края.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "gallery-02",
          name: "Gallery Captions",
          category: "content",
          description: {
            en: "Equal photos with captions, all on the page.",
            ru: "Одинаковые фото с подписями, все сразу на странице.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "gallery-03",
          name: "Gallery Strip",
          category: "content",
          description: {
            en: "Photos of one height in a row that scrolls sideways.",
            ru: "Фото одной высоты в ряд, листаются вбок.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "cta-02",
          name: "CTA Bar",
          category: "marketing",
          description: {
            en: "A quiet line with a button.",
            ru: "Спокойная полоса с кнопкой.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "cta-03",
          name: "CTA Signup",
          category: "marketing",
          description: {
            en: "Panel that collects e-mail addresses.",
            ru: "Панель для сбора адресов почты.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "footer-04",
          name: "Footer Contacts",
          category: "footers",
          description: {
            en: "Footer with a large phone, address and opening hours.",
            ru: "Подвал с крупным телефоном, адресом и часами работы.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
        {
          id: "footer-05",
          name: "Footer Line",
          category: "footers",
          description: {
            en: "The smallest footer, in one line.",
            ru: "Самый маленький подвал, в одну строку.",
          },
          isNew: true,
          type: "file" as const,
          iframeHeight: 0,
        },
      ]
    : []),
  {
    id: "hero-01",
    category: "hero",
    name: "Classic Hero",
    description: {
      en: "Hero with headline, CTA buttons, and side image placeholder",
      ru: "Hero с заголовком, CTA-кнопками и местом под изображение сбоку",
    },
    type: "file",
    iframeHeight: 650,
    isFeatured: true,
    isNew: true,
  },
  {
    id: "hero-02",
    category: "hero",
    name: "Split Hero",
    description: {
      en: "Full-height split hero with content and browser mockup",
      ru: "Hero на всю высоту в две колонки: контент и макет браузера",
    },
    type: "file",
    iframeHeight: 700,
    isNew: true,
  },
  {
    id: "hero-03",
    category: "hero",
    name: "Centered Hero",
    description: {
      en: "Centered hero with headline, description, and CTA buttons",
      ru: "Hero по центру с заголовком, описанием и CTA-кнопками",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-04",
    category: "hero",
    name: "Hero with Video",
    description: {
      en: "Hero with background or embedded video",
      ru: "Hero с фоновым или встроенным видео",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-05",
    category: "hero",
    name: "Hero with Form",
    description: {
      en: "Hero with integrated signup or contact form",
      ru: "Hero со встроенной формой регистрации или обратной связи",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-06",
    category: "hero",
    name: "Hero with Stats",
    description: {
      en: "Hero showcasing key metrics and numbers",
      ru: "Hero с ключевыми метриками и цифрами",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-07",
    category: "hero",
    name: "Hero with Features",
    description: {
      en: "Hero with feature highlights and icons",
      ru: "Hero с выделенными возможностями и иконками",
    },
    type: "file",
    iframeHeight: 700,
    isComingSoon: true,
  },
  {
    id: "hero-08",
    category: "hero",
    name: "Gradient Hero",
    description: {
      en: "Hero with animated gradient background",
      ru: "Hero с анимированным градиентным фоном",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-09",
    category: "hero",
    name: "Animated Hero",
    description: {
      en: "Hero with text animations and motion effects",
      ru: "Hero с анимацией текста и эффектами движения",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "hero-10",
    category: "hero",
    name: "Hero with Logo Cloud",
    description: {
      en: "Hero with partner/client logos below CTA",
      ru: "Hero с логотипами партнёров и клиентов под CTA",
    },
    type: "file",
    iframeHeight: 700,
    isComingSoon: true,
  },

  // ===== STATS =====
  {
    id: "stats-01",
    category: "stats",
    name: "Stats Card",
    description: {
      en: "Card with metric value, change percentage, and sparkline chart",
      ru: "Карточка со значением метрики, процентом изменения и спарклайном",
    },
    type: "file",
    iframeHeight: 200,
    isFeatured: true,
    isComingSoon: true,
  },
  {
    id: "stats-02",
    category: "stats",
    name: "Stats Grid",
    description: {
      en: "Grid of multiple stat cards with icons",
      ru: "Сетка из нескольких карточек статистики с иконками",
    },
    type: "file",
    iframeHeight: 300,
    isComingSoon: true,
  },
  {
    id: "stats-03",
    category: "stats",
    name: "Progress Stats",
    description: {
      en: "Stats with progress bars and percentages",
      ru: "Статистика с прогресс-барами и процентами",
    },
    type: "file",
    iframeHeight: 250,
    isComingSoon: true,
  },

  // ===== LOGIN =====
  {
    id: "login-01",
    category: "login",
    name: "Simple Login",
    description: {
      en: "Basic login form with email and password",
      ru: "Простая форма входа по email и паролю",
    },
    type: "file",
    iframeHeight: 500,
    isFeatured: true,
    isComingSoon: true,
  },
  {
    id: "login-02",
    category: "login",
    name: "Login with Social",
    description: {
      en: "Login form with social OAuth buttons",
      ru: "Форма входа с кнопками OAuth через соцсети",
    },
    type: "file",
    iframeHeight: 600,
    isComingSoon: true,
  },
  {
    id: "login-03",
    category: "login",
    name: "Login with Image",
    description: {
      en: "Split login with side image",
      ru: "Форма входа в две колонки с изображением сбоку",
    },
    type: "file",
    iframeHeight: 700,
    isComingSoon: true,
  },

  // ===== WEB3 =====
  {
    id: "web3-01",
    category: "web3",
    name: "Wallet Connect",
    description: {
      en: "Button with dropdown to connect crypto wallets",
      ru: "Кнопка с выпадающим списком для подключения крипто-кошельков",
    },
    type: "file",
    iframeHeight: 400,
    isFeatured: true,
    isComingSoon: true,
  },
  {
    id: "web3-02",
    category: "web3",
    name: "NFT Card",
    description: {
      en: "Card displaying NFT with image, title, price",
      ru: "Карточка NFT с изображением, названием и ценой",
    },
    type: "file",
    iframeHeight: 400,
    isComingSoon: true,
  },
  {
    id: "web3-03",
    category: "web3",
    name: "Token Balance",
    description: {
      en: "Display token balance with icon and value",
      ru: "Баланс токена с иконкой и значением",
    },
    type: "file",
    iframeHeight: 100,
    isComingSoon: true,
  },
  {
    id: "web3-04",
    category: "web3",
    name: "Tap Coin",
    description: {
      en: "Tap-to-earn screen: 3D coin that tilts toward the tap, balance and energy",
      ru: "Экран tap-to-earn: 3D-монета наклоняется к тапу, баланс и энергия",
    },
    type: "file",
    iframeHeight: 560,
    isNew: true,
    dependencies: ["@gooseui/button", "@gooseui/sliding-number"],
  },

  // ===== DASHBOARD =====
  {
    id: "dashboard-01",
    category: "dashboard",
    name: "Price Card",
    description: {
      en: "Current price display with chart and period selector",
      ru: "Текущая цена с графиком и выбором периода",
    },
    type: "file",
    iframeHeight: 400,
    isFeatured: true,
    isComingSoon: true,
  },

  // ===== MARKETING =====
  {
    id: "marketing-01",
    category: "marketing",
    name: "Promo Banner",
    description: {
      en: "Popup banner for promotions with countdown",
      ru: "Всплывающий промо-баннер с обратным отсчётом",
    },
    type: "file",
    iframeHeight: 300,
    isFeatured: true,
    isComingSoon: true,
  },
  {
    id: "marketing-02",
    category: "marketing",
    name: "Pricing Table",
    description: {
      en: "Plan cards with a monthly/yearly switch on radio inputs, no JavaScript",
      ru: "Карточки тарифов с переключателем «месяц/год» на радиокнопках, без JavaScript",
    },
    type: "file",
    iframeHeight: 640,
    isNew: true,
  },

  // ===== E-COMMERCE =====
  {
    id: "ecommerce-01",
    category: "e-commerce",
    name: "Product Card",
    description: {
      en: "Product display with image, title, price, and actions",
      ru: "Карточка товара с изображением, названием, ценой и действиями",
    },
    type: "file",
    iframeHeight: 400,
    isFeatured: true,
    isComingSoon: true,
  },

  // ===== BRANDS/LOGOS =====
  {
    id: "brands-01",
    category: "brands",
    name: "Brands Carousel",
    description: {
      en: "Infinite marquee of partner/client logos",
      ru: "Бесконечная бегущая строка с логотипами партнёров и клиентов",
    },
    type: "file",
    iframeHeight: 180,
    isFeatured: true,
    isNew: true,
  },
  {
    id: "brands-02",
    category: "brands",
    name: "Brands Double Row",
    description: {
      en: "Double row marquee with opposite directions",
      ru: "Две бегущие строки, движущиеся в противоположные стороны",
    },
    type: "file",
    iframeHeight: 280,
    isNew: true,
  },
  {
    id: "brands-03",
    category: "brands",
    name: "Brands Grid",
    description: {
      en: "Static grid of partner logos",
      ru: "Статичная сетка логотипов партнёров",
    },
    type: "file",
    iframeHeight: 200,
    isComingSoon: true,
  },

  // ===== SERVICES =====
  {
    id: "services-01",
    category: "services",
    name: "Services Marquee",
    description: {
      en: "Infinite scroll of service cards with icons",
      ru: "Бесконечная прокрутка карточек услуг с иконками",
    },
    type: "file",
    iframeHeight: 450,
    isFeatured: true,
    isNew: true,
  },
  {
    id: "services-02",
    category: "services",
    name: "Services Grid",
    description: {
      en: "Static grid of service cards",
      ru: "Статичная сетка карточек услуг",
    },
    type: "file",
    iframeHeight: 600,
    isNew: true,
  },
  {
    id: "services-03",
    category: "services",
    name: "Services Bento",
    description: {
      en: "Bento grid layout for services",
      ru: "Bento-сетка для услуг",
    },
    type: "file",
    iframeHeight: 500,
    isComingSoon: true,
  },

  // ===== AI =====
  {
    id: "ai-01",
    category: "ai",
    name: "Chat Interface",
    description: {
      en: "AI chat interface with message bubbles",
      ru: "AI-чат с пузырями сообщений",
    },
    type: "directory",
    iframeHeight: 600,
    isFeatured: true,
    isComingSoon: true,
  },

  // ===== FAQ =====
  {
    id: "faq-01",
    category: "faq",
    name: "Accordion FAQ",
    description: {
      en: "Expandable FAQ items with animated icons and numbering",
      ru: "Раскрывающиеся пункты FAQ с анимированными иконками и нумерацией",
    },
    type: "file",
    iframeHeight: 600,
    isFeatured: true,
    isNew: true,
  },
]

/**
 * Get block metadata by ID
 */
export function getBlockById(id: string): BlockMetadata | undefined {
  return blocksMetadata.find((block) => block.id === id)
}

/**
 * Get blocks by category
 */
export function getBlocksByCategory(category: string): BlockMetadata[] {
  return blocksMetadata.filter((block) => block.category === category)
}

/**
 * Get featured blocks
 */
export function getFeaturedBlocks(): BlockMetadata[] {
  return blocksMetadata.filter((block) => block.isFeatured)
}

/**
 * Get available blocks (not coming soon)
 */
export function getAvailableBlocks(): BlockMetadata[] {
  return blocksMetadata.filter((block) => !block.isComingSoon)
}

/**
 * Check if we're in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development"
}

/**
 * Get blocks for display (respects dev/prod mode)
 */
export function getDisplayBlocks(): BlockMetadata[] {
  if (isDevelopment()) {
    return blocksMetadata
  }
  return getAvailableBlocks()
}

/**
 * Get blocks by category for display (respects dev/prod mode)
 */
export function getDisplayBlocksByCategory(category: string): BlockMetadata[] {
  const blocks = getBlocksByCategory(category)
  if (isDevelopment()) {
    return blocks
  }
  return blocks.filter((b) => !b.isComingSoon)
}

/**
 * Count available blocks in a category
 */
export function countAvailableBlocksInCategory(category: string): number {
  return blocksMetadata.filter(
    (b) => b.category === category && !b.isComingSoon,
  ).length
}

/**
 * Count all blocks in a category
 */
export function countBlocksInCategory(category: string): number {
  return blocksMetadata.filter((b) => b.category === category).length
}
