import type { ReactNode } from "react"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import {
  CollectionListDocs,
  RecordFormDocs,
  RecordVersionsDocs,
} from "./admin-docs"
import { NavigationMenuDocs } from "./navigation-menu-docs"

type Row = [name: string, type: string, def: string, description: string]
type Pair = [name: string, text: string]

const rows = (value: Row[]) => value
const pairs = (value: Pair[]) => value

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const labels = {
  en: {
    installation: "Installation",
    usage: "Usage",
    examples: "Examples",
    props: "Props",
    features: "Features",
    prop: "Prop",
    type: "Type",
    def: "Default",
    description: "Description",
  },
  ru: {
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    features: "Возможности",
    prop: "Проп",
    type: "Тип",
    def: "По умолчанию",
    description: "Описание",
  },
} satisfies Dict<Record<string, string>>

function PropsTable({
  title,
  rows,
  locale,
}: {
  title: string
  rows: Row[]
  locale: Locale
}) {
  const l = labels[locale]
  return (
    <div>
      <h3 className="mb-3 text-lg font-semibold">{title}</h3>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[500px] text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3 text-left font-medium">{l.prop}</th>
              <th className="p-3 text-left font-medium">{l.type}</th>
              <th className="p-3 text-left font-medium">{l.def}</th>
              <th className="p-3 text-left font-medium">{l.description}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, type, def, description]) => (
              <tr key={name} className="border-t">
                <td className="p-3 font-mono text-xs">{name}</td>
                <td className="p-3 font-mono text-xs">{type}</td>
                <td className="p-3 font-mono text-xs">{def}</td>
                <td className="p-3">{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* header-mega-menu                                                           */
/* -------------------------------------------------------------------------- */

const megaEn = {
  intro:
    "A header with a logo, a mega menu across the full width of the page, plain links and two buttons. The menu is the MegaMenu component: categories on the left, links of the selected one on the right. The open state lives in a native <details>, so click, Enter and tap work without JavaScript. With a mouse the panel also opens on hover, the delays come from CSS transition-delay. Categories are radio buttons, arrow keys switch them. Below 768px the menu turns into an accordion on <details name> and the plain links move to a second row. A 0.5 kB client script only adds closing on Escape, on an outside click and after a link is chosen.",
  browserSupport: "Browser Support",
  s0: "Keeps only one menu section open.",
  s1: "Styles the menu when a section is open.",
  s2: "Positions the menu near its trigger.",
  hint: "Hover the trigger or focus it and press Enter. Tab moves into the categories, arrow keys switch them, the next Tab goes to the links. Escape closes the menu.",
  customTitle: "Your own data",
  customText:
    "Categories, links, brand and texts come through props. Default texts are in English.",
  routerTitle: "Router links",
  routerText:
    "renderLink swaps the anchor for your router's link, for the header and for the links inside the menu. Pass the received props through. The menu closes after a click on any link inside it.",
  blockProps: "HeaderMegaMenu",
  menuProps: "MegaMenu",
  menuPropsText:
    "categories, labels, renderLink and the rest of the menu props belong to the MegaMenu component the block is built on:",
  rows: rows([
    ["brand", "string", '"Arkelmo"', "Brand name next to the logo mark"],
    ["logo", "ReactNode", "example logo", "Your logo mark"],
    [
      "categories",
      "MegaMenuCategory[]",
      "demo data",
      "Categories: id, label, icon, description, links and footer",
    ],
    [
      "links",
      "{ label: string; href: string }[]",
      "Pricing, Company",
      "Plain links next to the menu trigger",
    ],
    [
      "labels",
      "{ home, menu, signIn, cta }",
      "English texts",
      "Texts of the logo link, menu trigger and buttons",
    ],
    ["signInHref", "string", '"#sign-in"', "Where the ghost button leads"],
    ["ctaHref", "string", '"#get-started"', "Where the main button leads"],
    ["className", "string", "-", "Classes for the header"],
    [
      "renderLink",
      "({ href, className, children }) => ReactNode",
      "<a>",
      "Render links with your own component",
    ],
  ]),
  menuRows: rows([
    [
      "layout",
      '"auto" | "columns" | "accordion"',
      '"auto"',
      "auto switches to the accordion below breakpoint",
    ],
    ["breakpoint", "number", "768", "Width in px where the accordion starts"],
    ["openDelay", "number", "120", "Hover delay before opening, ms"],
    [
      "closeDelay",
      "number",
      "280",
      "Delay before closing after the pointer leaves, ms",
    ],
    [
      "aimDelay",
      "number",
      "100",
      "Delay before a hovered category replaces the current one, ms",
    ],
    [
      "align",
      '"start" | "end"',
      '"start"',
      "Which edge of the trigger the panel lines up with",
    ],
    ["panelClassName", "string", "-", "Classes for the panel wrapper"],
  ]),
  features: pairs([
    [
      "Hover intent",
      "open, close and category-switch delays on CSS transition-delay, the panel does not flicker",
    ],
    [
      "Keyboard",
      "Enter opens, arrows switch categories, Escape closes and returns focus to the trigger",
    ],
    [
      "No JS",
      "opening, categories and the accordion work with JavaScript disabled, links are always in the HTML",
    ],
  ]),
}

const megaRu: typeof megaEn = {
  intro:
    "Хедер с логотипом, мега-меню на всю ширину страницы, обычными ссылками и двумя кнопками. Меню собрано из компонента MegaMenu: слева категории, справа ссылки выбранной. Открытость хранит нативный <details>, поэтому клик, Enter и касание работают без JavaScript. С мышью панель открывается ещё и по наведению, задержки задаёт CSS transition-delay. Категории сделаны на радиокнопках и переключаются стрелками. Ниже 768px меню становится аккордеоном на <details name>, а обычные ссылки уходят во вторую строку. Клиентский скрипт на 0,5 кБ только закрывает меню по Esc, по клику снаружи и после выбора ссылки.",
  browserSupport: "Поддержка браузеров",
  s0: "Оставляет открытым один раздел меню.",
  s1: "Меняет вид меню при открытии раздела.",
  s2: "Размещает меню рядом с кнопкой.",
  hint: "Наведите курсор на кнопку или сфокусируйте её и нажмите Enter. Tab переводит к категориям, стрелки их переключают, следующий Tab ведёт к ссылкам. Esc закрывает меню.",
  customTitle: "Свои данные",
  customText:
    "Категории, ссылки, название бренда и тексты приходят через пропсы. Тексты по умолчанию английские.",
  routerTitle: "Ссылки роутера",
  routerText:
    "Через renderLink можно заменить обычную ссылку на компонент вашего роутера: и в самом хедере, и внутри меню. Полученные пропсы передайте дальше. После клика по любой ссылке внутри меню оно закрывается.",
  blockProps: "HeaderMegaMenu",
  menuProps: "MegaMenu",
  menuPropsText:
    "Категории, тексты, renderLink и остальные пропсы меню относятся к компоненту MegaMenu, на котором собран блок:",
  rows: rows([
    ["brand", "string", '"Arkelmo"', "Название бренда рядом со значком"],
    ["logo", "ReactNode", "логотип из примера", "Свой значок"],
    [
      "categories",
      "MegaMenuCategory[]",
      "демо-данные",
      "Категории: id, label, icon, description, links и footer",
    ],
    [
      "links",
      "{ label: string; href: string }[]",
      "Pricing, Company",
      "Обычные ссылки рядом с кнопкой меню",
    ],
    [
      "labels",
      "{ home, menu, signIn, cta }",
      "английские тексты",
      "Тексты ссылки на главную, кнопки меню и кнопок справа",
    ],
    ["signInHref", "string", '"#sign-in"', "Куда ведёт прозрачная кнопка"],
    ["ctaHref", "string", '"#get-started"', "Куда ведёт главная кнопка"],
    ["className", "string", "-", "Классы хедера"],
    [
      "renderLink",
      "({ href, className, children }) => ReactNode",
      "<a>",
      "Рендер ссылок своим компонентом",
    ],
  ]),
  menuRows: rows([
    [
      "layout",
      '"auto" | "columns" | "accordion"',
      '"auto"',
      "auto переключает на аккордеон ниже breakpoint",
    ],
    [
      "breakpoint",
      "number",
      "768",
      "Ширина в px, с которой начинается аккордеон",
    ],
    ["openDelay", "number", "120", "Задержка перед открытием по наведению, мс"],
    [
      "closeDelay",
      "number",
      "280",
      "Задержка перед закрытием, когда курсор ушёл, мс",
    ],
    [
      "aimDelay",
      "number",
      "100",
      "Задержка, после которой категория под курсором сменяет текущую, мс",
    ],
    [
      "align",
      '"start" | "end"',
      '"start"',
      "К какому краю кнопки выравнивается панель",
    ],
    ["panelClassName", "string", "-", "Классы обёртки панели"],
  ]),
  features: pairs([
    [
      "Наведение с задержкой",
      "задержки на открытие, закрытие и смену категории сделаны на CSS transition-delay, панель не мигает",
    ],
    [
      "Клавиатура",
      "Enter открывает, стрелки переключают категории, Esc закрывает и возвращает фокус на кнопку",
    ],
    [
      "Без JS",
      "открытие, категории и аккордеон работают с отключённым JavaScript, ссылки всегда есть в HTML",
    ],
  ]),
}

const mega: Dict<typeof megaEn> = { en: megaEn, ru: megaRu }

function MegaMenuDocs({ locale }: { locale: Locale }) {
  const t = mega[locale]
  const l = labels[locale]
  return (
    <>
      <p className="text-muted-foreground">{t.intro}</p>

      <BrowserSupport
        title={t.browserSupport}
        features={[
          { featureId: "details-name", description: t.s0 },
          { featureId: "has", description: t.s1 },
          { featureId: "anchor-positioning", description: t.s2 },
        ]}
      />
      <p className="text-sm text-muted-foreground">{t.hint}</p>

      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {l.installation}
        </h2>
        <InstallCommand packageName="@gooseui/header-mega-menu" />
      </div>

      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {l.usage}
        </h2>
        <p>{demoBrand[locale]}</p>
        <CodeBlock>{`import { HeaderMegaMenu } from "@/components/blocks/headers/header-mega-menu"

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HeaderMegaMenu />
      <main>{children}</main>
    </>
  )
}`}</CodeBlock>
      </div>

      <div className="space-y-4">
        <h2 id="examples" className={h2}>
          {l.examples}
        </h2>
        <div className="space-y-8">
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.customTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.customText}</p>
            <CodeBlock>{`<HeaderMegaMenu
  brand="Arkelmo"
  labels={{ menu: "Catalog", signIn: "Log in", cta: "Try free" }}
  links={[{ label: "Pricing", href: "/pricing" }]}
  categories={[
    {
      id: "product",
      label: "Product",
      links: [
        { label: "Analytics", href: "/analytics", description: "Dashboards and reports" },
        { label: "API", href: "/api", description: "REST and webhooks" },
      ],
    },
    {
      id: "learn",
      label: "Learn",
      links: [{ label: "Guides", href: "/guides" }],
    },
  ]}
/>`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.routerTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.routerText}</p>
            <CodeBlock>{`import Link from "next/link"

<HeaderMegaMenu renderLink={(props) => <Link {...props} />} />`}</CodeBlock>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="props" className={h2}>
          {l.props}
        </h2>
        <div className="space-y-6">
          <PropsTable title={t.blockProps} rows={t.rows} locale={locale} />
          <div>
            <p className="mb-3 text-sm text-muted-foreground">
              {t.menuPropsText}
            </p>
            <PropsTable title={t.menuProps} rows={t.menuRows} locale={locale} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="features" className={h2}>
          {l.features}
        </h2>
        <ul className="list-inside list-disc space-y-2 text-muted-foreground">
          {t.features.map(([name, text]) => (
            <li key={name}>
              <strong className="text-foreground">{name}</strong>: {text}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* header-morphing                                                            */
/* -------------------------------------------------------------------------- */

const morphEn = {
  intro:
    "A sticky header that shrinks while you scroll: padding, logo size, nav spacing and a border with shadow follow the scroll position. In browsers with scroll-driven animations it is pure CSS tied to the nearest scroller with animation-timeline: scroll(); elsewhere a tiny passive scroll listener toggles data-compact and CSS transitions do the rest. Built from three components: MorphingHeader, MorphingLogo and MorphingNav.",
  browserSupport: "Browser Support",
  s0: "Shrinks the header while scrolling.",
  supportText:
    "Chromium uses scroll-driven animations. Safari and Firefox without them fall back to a scroll listener with CSS transitions. With reduced motion turned on the header stays full size.",
  hint: "Scroll inside the preview: the header shrinks over the first 80 px.",
  thresholdTitle: "Custom threshold",
  thresholdText:
    "compactThreshold sets how many pixels of scroll it takes to reach the compact state:",
  customTitle: "Your own compact styles",
  customText:
    "Any element inside can follow the same scroll range. Reuse the --mh-threshold variable set on the header:",
  forcedTitle: "Forced compact state",
  forcedText:
    "isCompact on MorphingLogo or MorphingNav turns off their animation and keeps the compact size:",
  blockProps: "HeaderMorphing",
  rows: rows([
    ["brand", "string", '"Arkelmo"', "Brand name next to the logo"],
    [
      "logo",
      "ReactNode",
      "example logo",
      "Custom logo (svg, img, text), shrinks with the header",
    ],
    ["logoSrc", "string", "-", "Deprecated: logo image URL, use logo"],
    [
      "links",
      "{ label: string; href: string }[]",
      "Features, Pricing, About",
      "Navigation links, hidden on screens narrower than 640px",
    ],
    ["ctaLabel", "string", '"Get started"', "Text of the main button"],
    ["ctaHref", "string", '"#get-started"', "Where the main button leads"],
    [
      "compactThreshold",
      "number",
      "80",
      "Scroll distance in px over which the header becomes compact",
    ],
    [
      "scrollContainer",
      "RefObject<HTMLElement>",
      "nearest scroller",
      "Scroll element to follow, forces the listener mode",
    ],
    ["as", '"header" | "div"', '"header"', "Root element"],
    ["className", "string", "-", "Classes for the header"],
    [
      "renderLink",
      "({ href, className, children }) => ReactNode",
      "<a>",
      "Render links with your own component",
    ],
  ]),
  headerRows: rows([
    [
      "compactThreshold",
      "number",
      "100",
      "Scroll distance in px over which the header becomes compact",
    ],
    [
      "scrollContainer",
      "RefObject<HTMLElement>",
      "nearest scroller",
      "Scroll element to follow",
    ],
    ["as", '"header" | "div"', '"header"', "Root element"],
    ["children", "ReactNode", "-", "Header content"],
    ["className", "string", "-", "Additional CSS classes"],
  ]),
  logoRows: rows([
    [
      "src",
      "string",
      "-",
      "Image URL. Without it children are used as the mark",
    ],
    [
      "children",
      "ReactNode",
      "-",
      "Custom mark (text, svg, img) when src is not set",
    ],
    ["alt", "string", '""', "Alt text for the logo image"],
    ["fullSize", "number", "48", "Logo height (px) in full mode"],
    ["compactSize", "number", "32", "Logo height (px) in compact mode"],
    [
      "isCompact",
      "boolean",
      "false",
      "Always compact, without the scroll animation",
    ],
    ["className", "string", "-", "Additional CSS classes"],
  ]),
  navRows: rows([
    [
      "isCompact",
      "boolean",
      "false",
      "Always compact, without the scroll animation",
    ],
    ["children", "ReactNode", "-", "Navigation links or items"],
    ["className", "string", "-", "Additional CSS classes"],
  ]),
  parts: "Components",
  partsText:
    "The block is assembled from the morphing-header component. Use it directly to build your own layout:",
  headerDesc:
    "Sticky header. Its padding shrinks from 1.25rem to 0.5rem and a border with shadow fades in over the first compactThreshold pixels of scroll.",
  logoDesc:
    "Logo image whose height shrinks from fullSize to compactSize together with the header.",
  navDesc:
    "Navigation wrapper whose gap and font size shrink together with the header.",
}

const morphRu: typeof morphEn = {
  intro:
    "Липкий хедер, который сжимается при прокрутке: отступы, размер логотипа, промежутки в навигации и рамка с тенью следуют за позицией скролла. Там, где есть scroll-driven анимации, это чистый CSS на ближайшем скроллере (animation-timeline: scroll()); в остальных браузерах крошечный passive-слушатель скролла переключает data-compact, а плавность дают CSS-переходы. Собран из трёх компонентов: MorphingHeader, MorphingLogo и MorphingNav.",
  browserSupport: "Поддержка браузеров",
  s0: "Уменьшает шапку при прокрутке.",
  supportText:
    "В Chromium работают scroll-driven анимации. Safari и Firefox без них используют слушатель скролла и CSS-переходы. При включённом «уменьшении движения» шапка остаётся полного размера.",
  hint: "Прокрутите превью: хедер сжимается за первые 80 px.",
  thresholdTitle: "Свой порог",
  thresholdText:
    "compactThreshold задаёт, за сколько пикселей прокрутки хедер станет компактным:",
  customTitle: "Свои стили компактного вида",
  customText:
    "Любой элемент внутри может идти по тому же отрезку прокрутки. Используйте переменную --mh-threshold, которую задаёт хедер:",
  forcedTitle: "Всегда компактный вид",
  forcedText:
    "isCompact у MorphingLogo или MorphingNav выключает их анимацию и оставляет компактный размер:",
  blockProps: "HeaderMorphing",
  rows: rows([
    ["brand", "string", '"Arkelmo"', "Название бренда рядом с логотипом"],
    [
      "logo",
      "ReactNode",
      "логотип из примера",
      "Свой логотип (svg, img, текст), сжимается вместе с шапкой",
    ],
    [
      "logoSrc",
      "string",
      "-",
      "Устарело: URL изображения логотипа, используйте logo",
    ],
    [
      "links",
      "{ label: string; href: string }[]",
      "Features, Pricing, About",
      "Ссылки навигации, скрыты ниже 640px",
    ],
    ["ctaLabel", "string", '"Get started"', "Текст главной кнопки"],
    ["ctaHref", "string", '"#get-started"', "Куда ведёт главная кнопка"],
    [
      "compactThreshold",
      "number",
      "80",
      "Сколько пикселей прокрутки нужно, чтобы хедер стал компактным",
    ],
    [
      "scrollContainer",
      "RefObject<HTMLElement>",
      "ближайший скроллер",
      "Элемент прокрутки, за которым следить; включает режим со слушателем",
    ],
    ["as", '"header" | "div"', '"header"', "Корневой элемент"],
    ["className", "string", "-", "Классы хедера"],
    [
      "renderLink",
      "({ href, className, children }) => ReactNode",
      "<a>",
      "Рендер ссылок своим компонентом",
    ],
  ]),
  headerRows: rows([
    [
      "compactThreshold",
      "number",
      "100",
      "Сколько пикселей прокрутки нужно, чтобы шапка стала компактной",
    ],
    [
      "scrollContainer",
      "RefObject<HTMLElement>",
      "ближайший скроллер",
      "Элемент прокрутки, за которым следить",
    ],
    ["as", '"header" | "div"', '"header"', "Корневой элемент"],
    ["children", "ReactNode", "-", "Содержимое шапки"],
    ["className", "string", "-", "Дополнительные CSS-классы"],
  ]),
  logoRows: rows([
    ["src", "string", "-", "URL изображения. Без него меткой служат children"],
    [
      "children",
      "ReactNode",
      "-",
      "Своя метка (текст, svg, img), если src не задан",
    ],
    ["alt", "string", '""', "Alt-текст логотипа"],
    ["fullSize", "number", "48", "Высота логотипа (px) в полном режиме"],
    ["compactSize", "number", "32", "Высота логотипа (px) в компактном режиме"],
    [
      "isCompact",
      "boolean",
      "false",
      "Всегда компактный вид, без анимации по скроллу",
    ],
    ["className", "string", "-", "Дополнительные CSS-классы"],
  ]),
  navRows: rows([
    [
      "isCompact",
      "boolean",
      "false",
      "Всегда компактный вид, без анимации по скроллу",
    ],
    ["children", "ReactNode", "-", "Ссылки или элементы навигации"],
    ["className", "string", "-", "Дополнительные CSS-классы"],
  ]),
  parts: "Компоненты",
  partsText:
    "Блок собран из компонента morphing-header. Используйте его напрямую, если нужна своя вёрстка:",
  headerDesc:
    "Липкая шапка. Её вертикальный отступ уменьшается с 1.25rem до 0.5rem, а рамка с тенью проявляется за первые compactThreshold пикселей прокрутки.",
  logoDesc:
    "Картинка логотипа, высота которой уменьшается с fullSize до compactSize вместе с шапкой.",
  navDesc:
    "Обёртка навигации: промежутки и размер шрифта уменьшаются вместе с шапкой.",
}

const morph: Dict<typeof morphEn> = { en: morphEn, ru: morphRu }

function MorphingDocs({ locale }: { locale: Locale }) {
  const t = morph[locale]
  const l = labels[locale]
  return (
    <>
      <p className="text-muted-foreground">{t.intro}</p>

      <BrowserSupport
        title={t.browserSupport}
        features={[
          { featureId: "scroll-driven-animations", description: t.s0 },
        ]}
      />
      <p className="text-sm text-muted-foreground">
        {t.supportText} {t.hint}
      </p>

      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {l.installation}
        </h2>
        <InstallCommand packageName="@gooseui/header-morphing" />
      </div>

      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {l.usage}
        </h2>
        <p>{demoBrand[locale]}</p>
        <CodeBlock>{`import { HeaderMorphing } from "@/components/blocks/headers/header-morphing"

<HeaderMorphing
  brand="Arkelmo"
  links={[
    { label: "Features", href: "/features" },
    { label: "Pricing", href: "/pricing" },
  ]}
  ctaLabel="Sign up"
  ctaHref="/signup"
/>`}</CodeBlock>
      </div>

      <div className="space-y-4">
        <h2 id="examples" className={h2}>
          {l.examples}
        </h2>
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-lg font-semibold">{t.thresholdTitle}</h3>
            <p className="mb-3 text-sm text-muted-foreground">
              {t.thresholdText}
            </p>
            <CodeBlock>{`<HeaderMorphing compactThreshold={200} />`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-semibold">{t.forcedTitle}</h3>
            <p className="mb-3 text-sm text-muted-foreground">{t.forcedText}</p>
            <CodeBlock>{`<MorphingHeader>
  <div className="flex items-center justify-between">
    <MorphingLogo src="/logo.svg" alt="Logo" isCompact />
    <MorphingNav isCompact>
      <a href="/">Home</a>
      <a href="/about">About</a>
    </MorphingNav>
  </div>
</MorphingHeader>`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-2 text-lg font-semibold">{t.customTitle}</h3>
            <p className="mb-3 text-sm text-muted-foreground">{t.customText}</p>
            <CodeBlock>{`/* In your global CSS */
@keyframes brand-compact {
  to { font-size: 0.875rem; }
}

@supports (animation-timeline: scroll()) {
  .brand {
    animation: brand-compact linear both;
    animation-timeline: scroll(nearest);
    animation-range: 0px var(--mh-threshold);
  }
}`}</CodeBlock>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="props" className={h2}>
          {l.props}
        </h2>
        <PropsTable title={t.blockProps} rows={t.rows} locale={locale} />
      </div>

      <div className="space-y-4">
        <h2 id="components" className={h2}>
          {t.parts}
        </h2>
        <p className="text-sm text-muted-foreground">{t.partsText}</p>
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-sm text-muted-foreground">{t.headerDesc}</p>
            <PropsTable
              title="MorphingHeader"
              rows={t.headerRows}
              locale={locale}
            />
          </div>
          <div>
            <p className="mb-3 text-sm text-muted-foreground">{t.logoDesc}</p>
            <PropsTable
              title="MorphingLogo"
              rows={t.logoRows}
              locale={locale}
            />
          </div>
          <div>
            <p className="mb-3 text-sm text-muted-foreground">{t.navDesc}</p>
            <PropsTable title="MorphingNav" rows={t.navRows} locale={locale} />
          </div>
        </div>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* tap-coin                                                                   */
/* -------------------------------------------------------------------------- */

const tapEn = {
  intro:
    "A finished tap-to-earn screen: a balance counter, a 3D coin and an energy bar with a refill button. The coin tilts toward the point you press, has a reeded edge and a shine on top, and every tap releases a floating +N from that point. Several fingers at once work too. The tilt is a CSS transform driven by two custom properties; JavaScript only reads the tap point. Each tap spends one unit of energy, and when it runs out the coin turns off. The file also exports TapCoin, the coin on its own.",
  browserSupport: "Browser Support",
  s0: "Creates coin gradients and shades.",
  hint: "Tap the coin, try several fingers on a touch screen, or focus it and press Enter or Space.",
  textsTitle: "Your own texts and numbers",
  textsText:
    "Labels, energy capacity, points per tap and the coin face come through props. Default texts are in English.",
  coinTitle: "The coin on its own",
  coinText:
    "TapCoin is the same coin without the screen around it. The face color comes from --tap-coin-face, the text color from --tap-coin-fg, the edge and the shine are derived from the face color. formatValue changes what floats up.",
  blockProps: "TapToEarn",
  coinProps: "TapCoin",
  cssVars: "CSS variables",
  rows: rows([
    ["initialScore", "number", "0", "Starting balance"],
    ["value", "number", "1", "Points added per tap"],
    ["maxEnergy", "number", "20", "Energy capacity, a tap spends one unit"],
    ["coinSize", "number", "200", "Coin diameter in px"],
    ["children", "ReactNode", "star icon", "Coin face content"],
    [
      "labels",
      "{ balance, tap, energy, refill }",
      "English texts",
      "Texts of the balance, the coin button, the energy bar and the refill button",
    ],
    [
      "onScoreChange",
      "(score: number) => void",
      "-",
      "Called after every tap with the new balance",
    ],
    ["className", "string", "-", "Classes for the screen"],
  ]),
  coinRows: rows([
    [
      "onTap",
      "(value: number) => void",
      "-",
      "Called on every tap with the added amount",
    ],
    ["value", "number", "1", "Amount per tap, shown as +N"],
    ["children", "ReactNode", "-", "Coin face content"],
    ["size", "number", "200", "Coin diameter in px"],
    ["maxTilt", "number", "16", "Max tilt in degrees"],
    [
      "formatValue",
      "(value: number) => string",
      '"+" + value',
      "Formats the floating number",
    ],
    ["disabled", "boolean", "false", "Turns the coin off"],
    ["aria-label", "string", '"Tap"', "Accessible name of the button"],
    [
      "className / style",
      "string / CSSProperties",
      "-",
      "Classes and styles for the wrapper",
    ],
    ["...props", 'ComponentProps<"button">', "-", "Other button attributes"],
  ]),
  varRows: rows([
    ["--tap-coin-face", "CSS color", "var(--primary)", "Face color"],
    [
      "--tap-coin-fg",
      "CSS color",
      "var(--primary-foreground)",
      "Face content color",
    ],
  ]),
  features: pairs([
    ["3D tilt", "the coin leans toward the pressed point"],
    ["Multi-touch", "each finger releases its own number"],
    ["Keyboard", "it is a real button: focus ring, Enter and Space"],
    [
      "Reduced motion",
      "with prefers-reduced-motion there is no tilt and numbers just fade in and out",
    ],
  ]),
}

const tapRu: typeof tapEn = {
  intro:
    "Законченный экран tap-to-earn: счётчик баланса, 3D-монета и шкала энергии с кнопкой пополнения. Монета наклоняется к точке нажатия, у неё ребристый край и блик сверху, а из места каждого тапа всплывает +N. Можно нажимать несколькими пальцами сразу. Наклон делает CSS-трансформация через две переменные, а JavaScript только считывает точку нажатия. Каждый тап тратит единицу энергии, когда она кончается, монета выключается. Из файла также экспортируется TapCoin, сама монета отдельно.",
  browserSupport: "Поддержка браузеров",
  s0: "Создаёт градиенты и оттенки монеты.",
  hint: "Нажмите на монету, на сенсорном экране попробуйте несколько пальцев, или переведите на неё фокус и жмите Enter или пробел.",
  textsTitle: "Свои тексты и числа",
  textsText:
    "Подписи, запас энергии, очки за тап и лицо монеты задаются пропсами. Тексты по умолчанию английские.",
  coinTitle: "Монета отдельно",
  coinText:
    "TapCoin это та же монета без экрана вокруг. Цвет лицевой стороны берётся из --tap-coin-face, цвет текста из --tap-coin-fg, край и блик подстраиваются под цвет лица. formatValue меняет то, что всплывает.",
  blockProps: "TapToEarn",
  coinProps: "TapCoin",
  cssVars: "CSS-переменные",
  rows: rows([
    ["initialScore", "number", "0", "Начальный баланс"],
    ["value", "number", "1", "Сколько очков даёт тап"],
    ["maxEnergy", "number", "20", "Запас энергии, тап тратит единицу"],
    ["coinSize", "number", "200", "Диаметр монеты в px"],
    ["children", "ReactNode", "иконка звезды", "Содержимое лицевой стороны"],
    [
      "labels",
      "{ balance, tap, energy, refill }",
      "английские тексты",
      "Тексты баланса, кнопки-монеты, шкалы энергии и кнопки пополнения",
    ],
    [
      "onScoreChange",
      "(score: number) => void",
      "-",
      "Вызывается после каждого тапа, получает новый баланс",
    ],
    ["className", "string", "-", "Классы экрана"],
  ]),
  coinRows: rows([
    [
      "onTap",
      "(value: number) => void",
      "-",
      "Вызывается при каждом тапе, получает прибавку",
    ],
    ["value", "number", "1", "Сколько прибавляет тап, показывается как +N"],
    ["children", "ReactNode", "-", "Содержимое лицевой стороны"],
    ["size", "number", "200", "Диаметр монеты в px"],
    ["maxTilt", "number", "16", "Максимальный наклон в градусах"],
    [
      "formatValue",
      "(value: number) => string",
      '"+" + value',
      "Форматирует всплывающее число",
    ],
    ["disabled", "boolean", "false", "Выключает монету"],
    ["aria-label", "string", '"Tap"', "Доступное имя кнопки"],
    [
      "className / style",
      "string / CSSProperties",
      "-",
      "Классы и стили обёртки",
    ],
    ["...props", 'ComponentProps<"button">', "-", "Остальные атрибуты кнопки"],
  ]),
  varRows: rows([
    ["--tap-coin-face", "CSS color", "var(--primary)", "Цвет лицевой стороны"],
    [
      "--tap-coin-fg",
      "CSS color",
      "var(--primary-foreground)",
      "Цвет содержимого на монете",
    ],
  ]),
  features: pairs([
    ["Наклон в 3D", "монета клонится к точке нажатия"],
    ["Мультитач", "каждый палец выпускает своё число"],
    ["Клавиатура", "это настоящая кнопка: фокус, Enter и пробел"],
    [
      "Без анимации",
      "при prefers-reduced-motion наклона нет, числа просто появляются и гаснут",
    ],
  ]),
}

const tap: Dict<typeof tapEn> = { en: tapEn, ru: tapRu }

function TapCoinDocs({ locale }: { locale: Locale }) {
  const t = tap[locale]
  const l = labels[locale]
  return (
    <>
      <p className="text-muted-foreground">{t.intro}</p>

      <BrowserSupport
        title={t.browserSupport}
        features={[{ featureId: "color-mix", description: t.s0 }]}
      />
      <p className="text-sm text-muted-foreground">{t.hint}</p>

      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {l.installation}
        </h2>
        <InstallCommand packageName="@gooseui/tap-coin" />
      </div>

      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {l.usage}
        </h2>
        <CodeBlock>{`import { TapToEarn } from "@/components/blocks/web3/tap-coin"

export default function Page() {
  return <TapToEarn onScoreChange={(score) => console.log(score)} />
}`}</CodeBlock>
      </div>

      <div className="space-y-4">
        <h2 id="examples" className={h2}>
          {l.examples}
        </h2>
        <div className="space-y-8">
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.textsTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.textsText}</p>
            <CodeBlock>{`<TapToEarn
  value={5}
  maxEnergy={50}
  labels={{ balance: "Points", energy: "Stamina", refill: "Rest" }}
>
  <span>XP</span>
</TapToEarn>`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.coinTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.coinText}</p>
            <CodeBlock>{`import { TapCoin } from "@/components/blocks/web3/tap-coin"

<TapCoin
  size={96}
  value={10}
  formatValue={(v) => \`+\${v} XP\`}
  style={{
    "--tap-coin-face": "var(--chart-1)",
    "--tap-coin-fg": "var(--background)",
  } as React.CSSProperties}
>
  XP
</TapCoin>`}</CodeBlock>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="props" className={h2}>
          {l.props}
        </h2>
        <div className="space-y-6">
          <PropsTable title={t.blockProps} rows={t.rows} locale={locale} />
          <PropsTable title={t.coinProps} rows={t.coinRows} locale={locale} />
          <PropsTable title={t.cssVars} rows={t.varRows} locale={locale} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="features" className={h2}>
          {l.features}
        </h2>
        <ul className="list-inside list-disc space-y-2 text-muted-foreground">
          {t.features.map(([name, text]) => (
            <li key={name}>
              <strong className="text-foreground">{name}</strong>: {text}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */
/* pricing-table                                                              */
/* -------------------------------------------------------------------------- */

const pricingEn = {
  intro:
    "Plan cards for a pricing page. The monthly/yearly switch is a pair of radio inputs, and CSS reads the checked one through :has() to show the matching prices, totals and links, so the table is a Server Component and ships no JavaScript. In a wide container every card spans the rows of a shared subgrid, so names, prices, buttons and feature lists line up across cards; in a narrow one the cards stack.",
  browserSupport: "Browser Support",
  s0: "Reads the checked period and swaps prices. Without it the switch is hidden and the default period is shown.",
  s1: "Lines up card rows across columns. Without it cards are flex columns of their own.",
  s2: "Stacks cards in a narrow container. Without it a 48rem media query is used.",
  s3: "Tints the highlighted card, the badge and the savings pill.",
  s4: "Picks a readable text color on a custom accent. Without it accentForeground is used.",
  hint: "Switch to Yearly: prices, totals and the savings change with no script on the page.",
  compareTitle: "Feature comparison",
  compareText:
    "Pass features as objects to mark missing ones and add a hint under a line. locale formats the prices, here in euros for Germany.",
  linksTitle: "Checkout link per period and a custom accent",
  linksText:
    "href accepts { monthly, yearly }: both links are rendered and CSS shows the one of the selected period. accentColor takes any CSS color; contrast-color() picks the text color where supported, accentForeground covers the rest.",
  formTitle: "Inside a form",
  formText:
    'Without href the plan button is a submit button with name="plan". Give the switch a name and a surrounding form receives both the plan and the period.',
  fixedTitle: "Fixed period",
  fixedText:
    "billing renders one period without a switch, for example when it comes from the URL.",
  blockProps: "PricingTable",
  planProps: "PricingPlan",
  rows: rows([
    ["plans", "PricingPlan[]", "-", "Plans in display order"],
    [
      "defaultBilling",
      '"monthly" | "yearly"',
      '"monthly"',
      "Period checked on first render",
    ],
    [
      "billing",
      '"monthly" | "yearly"',
      "-",
      "Fixed period: no switch, only these prices",
    ],
    ["name", "string", "useId()", "Name of the radio group, for forms"],
    [
      "yearlyDiscountLabel",
      "ReactNode",
      "-",
      "Pill next to Yearly, e.g. Save 20%",
    ],
    [
      "accentColor",
      "string",
      "var(--primary)",
      "Color of the highlighted plan, any CSS color",
    ],
    [
      "accentForeground",
      "string",
      "-",
      "Text on the accent where contrast-color() is missing",
    ],
    ["locale", "string", '"en-US"', "Locale for Intl.NumberFormat"],
    [
      "labels",
      "Partial<PricingTableLabels>",
      "English",
      "Texts of the switch, price lines and screen reader hints",
    ],
    ["className", "string", "-", "Classes for the wrapper"],
  ]),
  planRows: rows([
    ["id", "string", "-", "Unique id, also the value of the submit button"],
    ["name", "ReactNode", "-", "Plan name, an h3 inside an article"],
    [
      "price",
      "{ monthly: number; yearly: number }",
      "-",
      "Price of one month and the total for a year",
    ],
    ["currency", "string", "-", "ISO 4217 code"],
    [
      "features",
      "(string | { label, included, hint })[]",
      "-",
      "Strings, or objects with included and hint",
    ],
    [
      "cta",
      "{ label; href?: string | { monthly; yearly } }",
      "-",
      "Button text and a link: one, one per period, or none for a submit button",
    ],
    [
      "highlighted",
      "boolean",
      "false",
      "Accent border, tint and filled button",
    ],
    ["badge", "ReactNode", "-", "Label above the card"],
  ]),
  features: pairs([
    [
      "No JavaScript",
      "a Server Component; the switch is native radio inputs read by :has()",
    ],
    [
      "Keyboard",
      "Tab reaches the switch, the arrow keys change the period, focus ring on the pill",
    ],
    [
      "Screen readers",
      "a fieldset with a legend, only the visible price is announced, features read as included or not included",
    ],
    ["Forms", "the period and the plan arrive as regular form fields"],
    [
      "Stable layout",
      "rows are shared through subgrid, so prices and buttons stay level when the periods differ",
    ],
  ]),
}

const pricingRu: typeof pricingEn = {
  intro:
    "Карточки тарифов для страницы с ценами. Переключатель «месяц/год» сделан из двух радиокнопок, а CSS через :has() видит, какая выбрана, и показывает нужные цены, суммы и ссылки. Поэтому таблица остаётся серверным компонентом и не отправляет в браузер ни строчки JavaScript. В широком контейнере каждая карточка занимает строки общей subgrid-сетки, и названия, цены, кнопки и списки возможностей выстраиваются в линию; в узком карточки встают друг под другом.",
  browserSupport: "Поддержка браузеров",
  s0: "Узнаёт выбранный период и меняет цены. Без него переключатель скрыт, показан период по умолчанию.",
  s1: "Выравнивает строки карточек между колонками. Без него каждая карточка просто flex-колонка.",
  s2: "Ставит карточки в столбик в узком контейнере. Без них работает медиазапрос на 48rem.",
  s3: "Подкрашивает выделенную карточку, бейдж и плашку скидки.",
  s4: "Подбирает читаемый цвет текста на своём акценте. Без него берётся accentForeground.",
  hint: "Переключите на «Год»: цены, суммы и скидка меняются, а скриптов на странице нет.",
  compareTitle: "Сравнение возможностей",
  compareText:
    "Передайте возможности объектами, чтобы отметить недоступные и добавить подсказку под строкой. locale задаёт формат цен, здесь евро для Германии.",
  linksTitle: "Своя ссылка на оплату для каждого периода и свой акцент",
  linksText:
    "href принимает { monthly, yearly }: на странице обе ссылки, CSS показывает ту, что подходит к выбранному периоду. accentColor принимает любой CSS-цвет; цвет текста подбирает contrast-color(), а где его нет, берётся accentForeground.",
  formTitle: "Внутри формы",
  formText:
    'Без href кнопка тарифа становится кнопкой отправки с name="plan". Дайте переключателю name, и форма вокруг получит и тариф, и период.',
  fixedTitle: "Один период",
  fixedText:
    "billing показывает один период без переключателя, например когда он приходит из URL.",
  blockProps: "PricingTable",
  planProps: "PricingPlan",
  rows: rows([
    ["plans", "PricingPlan[]", "-", "Тарифы в порядке показа"],
    [
      "defaultBilling",
      '"monthly" | "yearly"',
      '"monthly"',
      "Какой период выбран при первой отрисовке",
    ],
    [
      "billing",
      '"monthly" | "yearly"',
      "-",
      "Фиксированный период: без переключателя, только эти цены",
    ],
    ["name", "string", "useId()", "name группы радиокнопок, нужен для форм"],
    [
      "yearlyDiscountLabel",
      "ReactNode",
      "-",
      "Плашка рядом с «Год», например «−20%»",
    ],
    [
      "accentColor",
      "string",
      "var(--primary)",
      "Цвет выделенного тарифа, любой CSS-цвет",
    ],
    [
      "accentForeground",
      "string",
      "-",
      "Цвет текста на акценте, если нет contrast-color()",
    ],
    ["locale", "string", '"en-US"', "Локаль для Intl.NumberFormat"],
    [
      "labels",
      "Partial<PricingTableLabels>",
      "English",
      "Тексты переключателя, строк с ценой и подсказок для скринридера",
    ],
    ["className", "string", "-", "Классы обёртки"],
  ]),
  planRows: rows([
    ["id", "string", "-", "Уникальный id, он же value кнопки отправки"],
    ["name", "ReactNode", "-", "Название тарифа, h3 внутри article"],
    [
      "price",
      "{ monthly: number; yearly: number }",
      "-",
      "Цена за месяц и сумма за год",
    ],
    ["currency", "string", "-", "Код валюты по ISO 4217"],
    [
      "features",
      "(string | { label, included, hint })[]",
      "-",
      "Строки или объекты с included и hint",
    ],
    [
      "cta",
      "{ label; href?: string | { monthly; yearly } }",
      "-",
      "Текст кнопки и ссылка: одна, своя на каждый период или никакой, тогда это кнопка отправки",
    ],
    [
      "highlighted",
      "boolean",
      "false",
      "Акцентная рамка, подкраска и залитая кнопка",
    ],
    ["badge", "ReactNode", "-", "Ярлык над карточкой"],
  ]),
  features: pairs([
    [
      "Без JavaScript",
      "серверный компонент; переключатель — нативные радиокнопки, которые читает :has()",
    ],
    [
      "Клавиатура",
      "Tab доводит до переключателя, стрелки меняют период, у выбранной плашки кольцо фокуса",
    ],
    [
      "Скринридеры",
      "fieldset с legend, зачитывается только видимая цена, у возможностей слышно «входит» или «не входит»",
    ],
    ["Формы", "период и тариф уходят обычными полями формы"],
    [
      "Ровные строки",
      "строки общие через subgrid, поэтому цены и кнопки стоят на одной высоте",
    ],
  ]),
}

const pricing: Dict<typeof pricingEn> = { en: pricingEn, ru: pricingRu }

function PricingTableDocs({ locale }: { locale: Locale }) {
  const t = pricing[locale]
  const l = labels[locale]
  return (
    <>
      <p className="text-muted-foreground">{t.intro}</p>

      <BrowserSupport
        title={t.browserSupport}
        features={[
          { featureId: "has", description: t.s0 },
          { featureId: "subgrid", description: t.s1 },
          { featureId: "container-queries", description: t.s2 },
          { featureId: "color-mix", description: t.s3 },
          { featureId: "contrast-color", description: t.s4 },
        ]}
      />
      <p className="text-sm text-muted-foreground">{t.hint}</p>

      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {l.installation}
        </h2>
        <InstallCommand packageName="@gooseui/pricing-table" />
      </div>

      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {l.usage}
        </h2>
        <CodeBlock>{`import {
  PricingTable,
  type PricingPlan,
} from "@/components/blocks/marketing/pricing-table"

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    price: { monthly: 12, yearly: 115 },
    currency: "USD",
    features: ["1 user", "50 invoices a month"],
    cta: { label: "Start free trial", href: "/signup?plan=starter" },
  },
  {
    id: "growth",
    name: "Growth",
    price: { monthly: 30, yearly: 288 },
    currency: "USD",
    highlighted: true,
    badge: "Most popular",
    features: ["5 users", "Unlimited invoices"],
    cta: { label: "Start free trial", href: "/signup?plan=growth" },
  },
]

export default function Pricing() {
  return <PricingTable plans={plans} yearlyDiscountLabel="Save 20%" />
}`}</CodeBlock>
      </div>

      <div className="space-y-4">
        <h2 id="examples" className={h2}>
          {l.examples}
        </h2>
        <div className="space-y-8">
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.compareTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              {t.compareText}
            </p>
            <CodeBlock>{`<PricingTable
  locale="de-DE"
  yearlyDiscountLabel="2 months free"
  plans={[
    {
      id: "hobby",
      name: "Hobby",
      price: { monthly: 0, yearly: 0 },
      currency: "EUR",
      features: [
        { label: "3 projects", included: true },
        { label: "Custom domains", included: false },
      ],
      cta: { label: "Sign up free", href: "/signup" },
    },
    {
      id: "pro",
      name: "Pro",
      price: { monthly: 19, yearly: 182.4 },
      currency: "EUR",
      highlighted: true,
      features: [
        { label: "100 GB storage", included: true, hint: "€0.02 per extra GB" },
      ],
      cta: { label: "Upgrade to Pro", href: "/upgrade" },
    },
  ]}
/>`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.linksTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.linksText}</p>
            <CodeBlock>{`<PricingTable
  defaultBilling="yearly"
  accentColor="oklch(0.72 0.16 160)"
  accentForeground="black"
  plans={[
    {
      id: "studio",
      name: "Studio",
      price: { monthly: 45, yearly: 432 },
      currency: "USD",
      highlighted: true,
      badge: "Best value",
      features: ["Shared component libraries"],
      cta: {
        label: "Choose Studio",
        href: {
          monthly: "/checkout?plan=studio&period=monthly",
          yearly: "/checkout?plan=studio&period=yearly",
        },
      },
    },
  ]}
/>`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.formTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.formText}</p>
            <CodeBlock>{`// app/pricing/page.tsx: a Server Component
import { redirect } from "next/navigation"

async function subscribe(formData: FormData) {
  "use server"
  const plan = formData.get("plan") // "starter" | "growth"
  const billing = formData.get("billing") // "monthly" | "yearly"
  redirect(\`/checkout?plan=\${plan}&billing=\${billing}\`)
}

export default function Pricing() {
  return (
    <form action={subscribe}>
      {/* no href: every CTA is <button type="submit" name="plan" value={id}> */}
      <PricingTable name="billing" plans={plans} />
    </form>
  )
}`}</CodeBlock>
          </div>
          <div>
            <h3 className="mb-3 text-lg font-medium">{t.fixedTitle}</h3>
            <p className="mb-4 text-sm text-muted-foreground">{t.fixedText}</p>
            <CodeBlock>{`export default async function Pricing({ searchParams }) {
  const { period } = await searchParams
  return (
    <PricingTable
      plans={plans}
      billing={period === "yearly" ? "yearly" : "monthly"}
    />
  )
}`}</CodeBlock>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="props" className={h2}>
          {l.props}
        </h2>
        <div className="space-y-6">
          <PropsTable title={t.blockProps} rows={t.rows} locale={locale} />
          <PropsTable title={t.planProps} rows={t.planRows} locale={locale} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 id="features" className={h2}>
          {l.features}
        </h2>
        <ul className="list-inside list-disc space-y-2 text-muted-foreground">
          {t.features.map(([name, text]) => (
            <li key={name}>
              <strong className="text-foreground">{name}</strong>: {text}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/* -------------------------------------------------------------------------- */

const demoBrand: Dict<string> = {
  en: "Arkelmo is an invented company from the examples. Pass your name to brand and your mark to logo.",
  ru: "Arkelmo это вымышленная компания для примеров. Своё название передайте в brand, свой знак в logo.",
}

const SECTIONS: Record<
  string,
  { name: string; file: string; props: string; note: Dict<string> }
> = {
  "header-announcement": {
    name: "HeaderAnnouncement",
    file: "headers/header-announcement",
    props: `brand="Arkelmo"
  links={[{ label: "Courses", href: "/courses" }]}
  announcement={{ text: "New course is open", href: "/courses/new" }}`,
    note: {
      en: "Pass announcement={null} to hide the bar. With storageKey a closed bar stays closed on the next visit.",
      ru: "announcement={null} убирает полосу. С storageKey закрытая полоса не появится при следующем визите.",
    },
  },
  "header-docs": {
    name: "HeaderDocs",
    file: "headers/header-docs",
    props: `brand="Arkelmo"
  links={[{ label: "Components", href: "/docs/components" }]}
  github={{ owner: "goosen-x", repo: "gooseui" }}`,
    note: {
      en: "Search opens with Cmd/Ctrl+K or a slash. Pass your pages in searchItems. The star count is loaded from GitHub, or pass your own number in stars.",
      ru: "Поиск открывается по Cmd/Ctrl+K или косой черте. Свои страницы передайте в searchItems. Число звёзд загружается с GitHub, своё можно передать в stars.",
    },
  },
  "header-floating": {
    name: "HeaderFloating",
    file: "headers/header-floating",
    props: `brand="Arkelmo"
  links={[{ label: "Work", href: "#work" }]}
  services={[{ title: "Product design", href: "#design" }]}
  ctaHref="#start"`,
    note: {
      en: "The bar shrinks on scroll. An empty services list removes the dropdown.",
      ru: "При прокрутке панель сжимается. С пустым services выпадающего списка не будет.",
    },
  },
  "header-portfolio": {
    name: "HeaderPortfolio",
    file: "headers/header-portfolio",
    props: `brand="Arkelmo"
  links={[{ label: "Projects", href: "/projects" }]}
  cvHref="/cv.pdf"`,
    note: {
      en: "Pass breadcrumbs on inner pages: the trail appears after the name.",
      ru: "На внутренних страницах передайте breadcrumbs: путь появится после имени.",
    },
  },
  "header-centered": {
    name: "HeaderCentered",
    file: "headers/header-centered",
    props: `brand="Arkelmo"
  links={[{ label: "Templates", href: "/templates" }]}
  activeHref="/templates"
  categories={[]}`,
    note: {
      en: "On phones the menu also lists categories. An empty array removes that list.",
      ru: "На телефоне в меню есть ещё список categories. Пустой массив его убирает.",
    },
  },
  "header-capsule": {
    name: "HeaderCapsule",
    file: "headers/header-capsule",
    props: `brand="Arkelmo"
  links={[{ label: "Courses", href: "/courses" }]}
  signInHref="/login"`,
    note: {
      en: "Dark in the light theme and light in the dark one. Links move into a menu below 1280px.",
      ru: "В светлой теме тёмный, в тёмной светлый. До 1280px ссылки уходят в меню.",
    },
  },
  "header-game": {
    name: "HeaderGame",
    file: "headers/header-game",
    props: `brand="Arkelmo"
  streak={5}
  coins={120}`,
    note: {
      en: "The coins open a drawer with the balance, ways to earn and history.",
      ru: "Монеты открывают шторку с балансом, способами заработать и историей.",
    },
  },
  "header-shop": {
    name: "HeaderShop",
    file: "headers/header-shop",
    props: `brand="Arkelmo"
  links={[{ label: "Catalog", href: "/catalog" }]}
  phone={{ label: "+1 202 555 0147", href: "tel:+12025550147" }}
  cartCount={2}`,
    note: {
      en: "Pass cartHref={null} to hide the cart.",
      ru: "cartHref={null} убирает корзину.",
    },
  },
  "header-two-tier": {
    name: "HeaderTwoTier",
    file: "headers/header-two-tier",
    props: `brand="Arkelmo"
  searchAction="/search"
  promoEndsAt="2027-03-01T10:00:00Z"`,
    note: {
      en: "The text of the top bar comes from promo, the countdown from promoEndsAt, the wide panel from catalog. Without promoEndsAt the timer counts down to a demo date.",
      ru: "Текст верхней полосы берётся из promo, срок отсчёта из promoEndsAt, широкая панель из catalog. Без promoEndsAt таймер идёт до демонстрационной даты.",
    },
  },
  "header-newsroom": {
    name: "HeaderNewsroom",
    file: "headers/header-newsroom",
    props: `brand="Arkelmo"
  categories={[{
    slug: "tech",
    name: "Tech",
    articles: [{ slug: "chips", title: "New chips", date: "2026-05-12" }],
  }]}`,
    note: {
      en: "Sections, formats and search open on top of the page. Articles for the panels come through categories.",
      ru: "Разделы, форматы и поиск открываются поверх страницы. Статьи для панелей передаются в categories.",
    },
  },
  "header-cobrand": {
    name: "HeaderCobrand",
    file: "headers/header-cobrand",
    props: `links={[{ label: "Features", href: "/features" }]}
  secondaryLinks={[]}
  mobileLinks={[]}
  signIn={{ label: "Sign in", href: "/login" }}
  cta={{ label: "Start", href: "/start" }}`,
    note: {
      en: "Put your marks into partnerLogo and productLogo, a thin divider separates them.",
      ru: "Свои знаки передайте в partnerLogo и productLogo, между ними встанет тонкая черта.",
    },
  },
  "hero-cover": {
    name: "HeroCover",
    file: "hero/hero-cover",
    props: `image={{ src: "/shop.webp", alt: "Coffee shop interior" }}
  title="Coffee roasted next door"
  action={{ label: "See the menu", href: "#menu" }}`,
    note: {
      en: "Dark photos work best. The gradient keeps the text readable on bright ones.",
      ru: "Лучше подходят тёмные снимки. На светлых текст поддерживает градиент.",
    },
  },
  "price-list": {
    name: "PriceList",
    file: "prices/price-list",
    props: `title="Menu"
  groups={[{
    id: "filter",
    title: "Filter",
    items: [{ id: "v60", name: "V60", prices: [{ label: "300 ml", value: "$5" }] }],
  }]}`,
    note: {
      en: "All groups are visible at once. Tabs appear when the list has more than 24 rows, or set view yourself.",
      ru: "Все разделы видны сразу. Вкладки появляются, когда строк больше 24. Режим можно задать через view.",
    },
  },
  "hero-centered": {
    name: "HeroCentered",
    file: "hero/hero-centered",
    props: `title="Invoices without spreadsheets"
  action={{ label: "Start for free", href: "#start" }}
  image={{ src: "/screen.webp", alt: "List of invoices" }}`,
    note: {
      en: "Use a wide screenshot, 2:1 or close to it. On phones its left part stays visible.",
      ru: "Лучше всего подходит широкий скриншот, примерно 2:1. На телефоне видна его левая часть.",
    },
  },
  "feature-list": {
    name: "FeatureList",
    file: "features/feature-list",
    props: `items={[{
    id: "time",
    icon: Clock,
    title: "We arrive on time",
    description: "You choose a two-hour window.",
  }]}`,
    note: {
      en: "icon takes any lucide-react icon and may be left out.",
      ru: "В icon передайте любую иконку lucide-react. Её можно не указывать.",
    },
  },
  "feature-bento": {
    name: "FeatureBento",
    file: "features/feature-bento",
    props: `items={[
    { id: "wheel", title: "Two hours at the wheel", image: { src: "/wheel.webp", alt: "Potter's wheel" } },
    { id: "group", title: "Six people in a group" },
    { id: "glaze", title: "Your own glaze" },
  ]}`,
    note: {
      en: "Pass three to six items. The first one is always wide, so give it a photo.",
      ru: "Передайте от трёх до шести пунктов. Первый всегда широкий, ему нужно фото.",
    },
  },
  steps: {
    name: "Steps",
    file: "content/steps",
    props: `items={[
    { id: "ask", title: "Leave a request", time: "2 minutes" },
    { id: "clean", title: "Get a clean home", time: "3 hours" },
  ]}`,
    note: {
      en: "Up to four steps stand in a row. A longer list goes down next to the title.",
      ru: "До четырёх шагов встают в ряд. Длинный список идёт столбцом рядом с заголовком.",
    },
  },
  "key-numbers": {
    name: "KeyNumbers",
    file: "content/key-numbers",
    props: `items={[
    { id: "group", value: "6", label: "people in a group" },
    { id: "time", value: "2 h", label: "at the wheel" },
  ]}`,
    note: {
      en: "Use note to say where the numbers come from.",
      ru: "В note можно указать, откуда взяты цифры.",
    },
  },
  "faq-split": {
    name: "FaqSplit",
    file: "content/faq-split",
    props: `items={[{
    question: "Can I move the visit?",
    answer: "Yes, if you tell us a day before.",
  }]}`,
    note: {
      en: "Built on native details, so it opens without JavaScript.",
      ru: "Работает на нативном details и открывается без JavaScript.",
    },
  },
  "logo-row": {
    name: "LogoRow",
    file: "marketing/logo-row",
    props: `title="Our products"
  items={[{ id: "cloud", name: "Cloud", image: "/logos/cloud.svg" }]}`,
    note: {
      en: "Without image the name is shown as text. Put a small picture before it with mark.",
      ru: "Если image не задан, название выводится текстом. Значок перед ним передаётся через mark.",
    },
  },
  plans: {
    name: "Plans",
    file: "prices/plans",
    props: `items={[{
    id: "deep",
    name: "Deep",
    price: "$120",
    features: ["Kitchen", "Windows"],
    featured: true,
    action: { label: "Choose", href: "#contacts" },
  }]}`,
    note: {
      en: "The price is ready text, so any currency and unit will do.",
      ru: "Цена передаётся готовым текстом, поэтому валюта и единица могут быть любыми.",
    },
  },
  "contact-form": {
    name: "ContactForm",
    file: "contacts/contact-form",
    props: `endpoint="https://example.com/api/request"
  fields={{ name: "Name", phone: "Phone" }}
  consent="I agree to the processing of my personal data"`,
    note: {
      en: "The form sends FormData by POST and expects a 2xx answer. Without endpoint it only checks the fields.",
      ru: "Форма отправляет FormData методом POST и ждёт ответ 2xx. Без endpoint она только проверяет поля.",
    },
  },
  "team-grid": {
    name: "TeamGrid",
    file: "team/team-grid",
    props: `people={[{
    id: "anna",
    name: "Anna Reed",
    role: "Dentist",
    action: { label: "Book a visit", href: "#contacts" },
  }]}`,
    note: {
      en: "Add image to a person to show a photo. Without photos the cards become compact.",
      ru: "Чтобы показать фото, добавьте человеку image. Если фото нет ни у кого, карточки становятся компактнее.",
    },
  },
  locations: {
    name: "Locations",
    file: "contacts/locations",
    props: `places={[{
    id: "center",
    name: "Old Town",
    address: "12 Baker Street",
    timeZone: "Europe/London",
    hours: [{ days: [1, 2, 3, 4, 5], open: "08:00", close: "21:00" }],
  }]}`,
    note: {
      en: "The status uses the time zone of the place and understands hours after midnight.",
      ru: "Статус считается по часовому поясу адреса. Работа после полуночи тоже учитывается.",
    },
  },
  story: {
    name: "Story",
    file: "content/story",
    props: `title="We roast twice a week"
  paragraphs={["The roast date is on every bag."]}
  image={{ src: "/beans.webp", alt: "Roasted coffee beans" }}`,
    note: {
      en: "Set reverse to put the photo on the left. On phones the text always goes first.",
      ru: "С reverse фото встаёт слева. На телефоне первым всегда идёт текст.",
    },
  },
  "photo-gallery": {
    name: "PhotoGallery",
    file: "content/photo-gallery",
    props: `title="Inside"
  photos={[{ src: "/room.webp", alt: "Coffee shop interior" }]}`,
    note: {
      en: "The mosaic shows up to five photos. The rest open in the viewer.",
      ru: "В мозаике до пяти фото. Остальные открываются в просмотре.",
    },
  },
  "reviews-grid": {
    name: "ReviewsGrid",
    file: "reviews/reviews-grid",
    props: `reviews={[{
    id: "first",
    author: "Customer name",
    text: "The original text of the review",
    rating: 5,
    source: { label: "Google Maps", href: "https://…" },
  }]}`,
    note: {
      en: "source is required. Paste the original text and link to the page where it was published.",
      ru: "Поле source обязательно. Вставьте исходный текст и ссылку на страницу, где он опубликован.",
    },
  },
  "hero-signup": {
    name: "HeroSignup",
    file: "hero/hero-signup",
    props: `title="Clay classes for beginners"
  signup={{ submit: "Tell me first", endpoint: "https://example.com/api/signup" }}`,
    note: {
      en: "The form sends email by POST. Without endpoint it only checks the address.",
      ru: "Форма отправляет поле email методом POST. Без endpoint она только проверяет адрес.",
    },
  },
  "hero-wide": {
    name: "HeroWide",
    file: "hero/hero-wide",
    props: `title="Coffee roasted next door"
  image={{ src: "/room.webp", alt: "Coffee shop interior" }}
  action={{ label: "See the menu", href: "#menu" }}`,
    note: {
      en: "The photo is cropped to 5:2 on wide screens and to 4:3 on phones.",
      ru: "На широком экране фото обрезается до 5:2, на телефоне до 4:3.",
    },
  },
  "feature-split": {
    name: "FeatureSplit",
    file: "features/feature-split",
    props: `items={[{ id: "time", icon: Clock, title: "We arrive on time" }]}`,
    note: {
      en: "Suits four reasons and more: the title stays beside them while the page scrolls.",
      ru: "Подходит для четырёх пунктов и больше: заголовок остаётся рядом при прокрутке.",
    },
  },
  "feature-photo": {
    name: "FeaturePhoto",
    file: "features/feature-photo",
    props: `image={{ src: "/wheel.webp", alt: "Potter's wheel" }}
  items={[{ id: "group", icon: UsersRound, title: "Six people in a group" }]}`,
    note: {
      en: "The photo turns into a 4:5 portrait on wide screens.",
      ru: "На широком экране фото становится вертикальным, 4:5.",
    },
  },
  "feature-table": {
    name: "FeatureTable",
    file: "features/feature-table",
    props: `items={[{ id: "price", icon: FileText, title: "One price" }]}`,
    note: {
      en: "Rows are full with three, four, six, eight, nine or twelve items.",
      ru: "Ряды заполняются целиком, если пунктов три, четыре, шесть, восемь, девять или двенадцать.",
    },
  },
  "step-cards": {
    name: "StepCards",
    file: "content/step-cards",
    props: `items={[
    { id: "ask", title: "Leave a request", time: "2 minutes" },
    { id: "clean", title: "Get a clean home", time: "3 hours" },
  ]}`,
    note: {
      en: "The number comes from the order of items.",
      ru: "Номер берётся из порядка в items.",
    },
  },
  "step-timeline": {
    name: "StepTimeline",
    file: "content/step-timeline",
    props: `items={[
    { id: "meet", time: "10:00", title: "We meet at the gate" },
    { id: "lunch", time: "13:00", title: "Lunch by the lake" },
  ]}`,
    note: {
      en: "time takes any short text: 10:00, Day 2 or May.",
      ru: "В time подойдёт любой короткий текст: 10:00, «День 2» или «Май».",
    },
  },
  "numbers-panel": {
    name: "NumbersPanel",
    file: "content/numbers-panel",
    props: `items={[{ id: "group", value: "6", label: "people in a group" }]}`,
    note: {
      en: "On phones the number and its caption share one row.",
      ru: "На телефоне цифра и подпись стоят в одной строке.",
    },
  },
  "numbers-beside": {
    name: "NumbersBeside",
    file: "content/numbers-beside",
    props: `title="A small studio"
  items={[{ id: "group", value: "6", label: "people in a group" }]}`,
    note: {
      en: "Two and four numbers stand in pairs, three go in a column.",
      ru: "Две и четыре цифры встают парами, три идут столбцом.",
    },
  },
  "logo-grid": {
    name: "LogoGrid",
    file: "marketing/logo-grid",
    props: `items={[{ id: "cloud", name: "Cloud", image: "/logos/cloud.svg" }]}`,
    note: {
      en: "Without image the name is shown as text. Put a small picture before it with mark.",
      ru: "Если image не задан, название выводится текстом. Значок перед ним передаётся через mark.",
    },
  },
  "logo-marquee": {
    name: "LogoMarquee",
    file: "marketing/logo-marquee",
    props: `items={[{ id: "cloud", name: "Cloud", image: "/logos/cloud.svg" }]}`,
    note: {
      en: "With reduced motion the logos stand still and wrap to the next line.",
      ru: "Если в системе отключена анимация, логотипы стоят на месте и переносятся на новую строку.",
    },
  },
  "plan-picker": {
    name: "PlanPicker",
    file: "prices/plan-picker",
    props: `items={[{
    id: "deep",
    name: "Deep",
    price: "$120",
    features: ["Kitchen", "Windows"],
    action: { label: "Choose", href: "#contacts" },
  }]}`,
    note: {
      en: "The featured plan is chosen at the start. Arrow keys switch plans.",
      ru: "Сначала выбран пакет с featured. Пакеты можно переключать стрелками.",
    },
  },
  "plan-rows": {
    name: "PlanRows",
    file: "prices/plan-rows",
    props: `items={[{
    id: "deep",
    name: "Deep",
    price: "$120",
    features: ["Kitchen", "Windows"],
    action: { label: "Choose", href: "#contacts" },
  }]}`,
    note: {
      en: "Works well when packages have long lists of different length.",
      ru: "Удобно, когда у пакетов длинные списки разной длины.",
    },
  },
  "price-cards": {
    name: "PriceCards",
    file: "prices/price-cards",
    props: `groups={[{
    id: "coffee",
    title: "Coffee",
    items: [{ id: "latte", name: "Latte", image: { src: "/latte.webp", alt: "Latte" }, prices: [{ value: "$4.20" }] }],
  }]}`,
    note: {
      en: "On phones the photo becomes small and stands to the left of the text.",
      ru: "На телефоне фото становится маленьким и встаёт слева от текста.",
    },
  },
  "price-table": {
    name: "PriceTable",
    file: "prices/price-table",
    props: `groups={[{
    id: "home",
    title: "Home cleaning",
    items: [{ id: "deep", name: "Deep", prices: [{ label: "1 room", value: "$120" }, { label: "2 rooms", value: "$150" }] }],
  }]}`,
    note: {
      en: "Columns are made from price labels. Prices with the same label share a column.",
      ru: "Столбцы собираются из label у цен. Цены с одинаковым label попадают в один столбец.",
    },
  },
  "faq-columns": {
    name: "FaqColumns",
    file: "faq/faq-columns",
    props: `items={[{
    question: "Can I move the visit?",
    answer: "Yes, if you tell us a day before.",
  }]}`,
    note: {
      en: "Use it when answers take one or two sentences.",
      ru: "Подходит, когда ответ занимает одно-два предложения.",
    },
  },
  "faq-cards": {
    name: "FaqCards",
    file: "faq/faq-cards",
    props: `items={[{
    question: "Can I move the visit?",
    answer: "Yes, if you tell us a day before.",
  }]}`,
    note: {
      en: "Built on native details. One answer stays open at a time.",
      ru: "Работает на нативном details. Открыт только один ответ.",
    },
  },
  "contact-cards": {
    name: "ContactCards",
    file: "contacts/contact-cards",
    props: `details={[
    { id: "phone", kind: "phone", label: "+1 202 555 0147", href: "tel:+12025550147" },
    { id: "address", kind: "address", label: "12 Baker Street" },
  ]}`,
    note: {
      en: "The whole card is a link when href is set.",
      ru: "Если задан href, ссылкой становится вся карточка.",
    },
  },
  "contact-photo": {
    name: "ContactPhoto",
    file: "contacts/contact-photo",
    props: `image={{ src: "/studio.webp", alt: "Pottery studio" }}
  endpoint="https://example.com/api/request"`,
    note: {
      en: "The form works the same way as Contact Form. The photo is darkened, so any will do.",
      ru: "Форма работает так же, как Contact Form. Фото затемняется, поэтому подойдёт любое.",
    },
  },
  "location-list": {
    name: "LocationList",
    file: "contacts/location-list",
    props: `places={[{
    id: "center",
    name: "Old Town",
    address: "12 Baker Street",
    timeZone: "Europe/London",
    hours: [{ days: [1, 2, 3, 4, 5], open: "08:00", close: "21:00" }],
  }]}`,
    note: {
      en: "Suits four addresses and more. The status uses the time zone of the place.",
      ru: "Подходит для четырёх адресов и больше. Статус считается по часовому поясу адреса.",
    },
  },
  "location-map": {
    name: "LocationMap",
    file: "contacts/location-map",
    props: `places={[{
    id: "center",
    name: "Old Town",
    address: "12 Baker Street",
    timeZone: "Europe/London",
    hours: [{ days: [1, 2, 3, 4, 5], open: "08:00", close: "21:00" }],
    mapEmbed: "https://www.openstreetmap.org/export/embed.html?bbox=…",
  }]}`,
    note: {
      en: "The map loads only after a click. In mapEmbed pass a page made for frames, for example from the Yandex Maps widget builder.",
      ru: "Карта загружается только после нажатия. В mapEmbed передайте адрес для вставки, например из конструктора Яндекс Карт.",
    },
  },
  "team-list": {
    name: "TeamList",
    file: "team/team-list",
    props: `people={[{
    id: "anna",
    name: "Anna Reed",
    role: "Dentist",
    action: { label: "Book a visit", href: "#contacts" },
  }]}`,
    note: {
      en: "Photos are small circles, so any portrait works.",
      ru: "Фото показаны маленькими кругами, подойдёт любой портрет.",
    },
  },
  "team-portraits": {
    name: "TeamPortraits",
    file: "team/team-portraits",
    props: `people={[{
    id: "anna",
    name: "Anna Reed",
    role: "Dentist",
    image: { src: "/anna.webp", alt: "" },
  }]}`,
    note: {
      en: "Use vertical photos, 4:5 or close to it.",
      ru: "Лучше брать вертикальные фото, примерно 4:5.",
    },
  },
  "review-slider": {
    name: "ReviewSlider",
    file: "reviews/review-slider",
    props: `reviews={[{
    id: "first",
    author: "Customer name",
    text: "The original text of the review",
    source: { label: "Google Maps", href: "https://…" },
  }]}`,
    note: {
      en: "source is required. One review is shown without arrows.",
      ru: "Поле source обязательно. Если отзыв один, стрелок не будет.",
    },
  },
  "review-columns": {
    name: "ReviewColumns",
    file: "reviews/review-columns",
    props: `reviews={[{
    id: "first",
    author: "Customer name",
    text: "The original text of the review",
    source: { label: "Google Maps", href: "https://…" },
  }]}`,
    note: {
      en: "source is required. Reviews read from top to bottom, column by column.",
      ru: "Поле source обязательно. Отзывы читаются сверху вниз, колонка за колонкой.",
    },
  },
  "story-wide": {
    name: "StoryWide",
    file: "content/story-wide",
    props: `title="We roast twice a week"
  paragraphs={["The roast date is on every bag."]}
  image={{ src: "/machine.webp", alt: "Espresso machine" }}`,
    note: {
      en: "The photo is cropped to 5:2 on wide screens.",
      ru: "На широком экране фото обрезается до 5:2.",
    },
  },
  "story-panel": {
    name: "StoryPanel",
    file: "content/story-panel",
    props: `title="We roast twice a week"
  paragraphs={["The roast date is on every bag."]}
  image={{ src: "/filter.webp", alt: "Paper filter" }}`,
    note: {
      en: "Set reverse to put the photo on the left.",
      ru: "С reverse фото встаёт слева.",
    },
  },
  "gallery-captions": {
    name: "GalleryCaptions",
    file: "content/gallery-captions",
    props: `photos={[{ src: "/bowl.webp", alt: "Blue bowl", caption: "Blue bowl, 2026" }]}`,
    note: {
      en: "Good for finished works. A photo opens in the viewer.",
      ru: "Подходит для выполненных работ. Фото открывается в просмотре.",
    },
  },
  "gallery-strip": {
    name: "GalleryStrip",
    file: "content/gallery-strip",
    props: `photos={[{ src: "/room.webp", alt: "Coffee shop interior" }]}`,
    note: {
      en: "Vertical and horizontal photos keep their proportions.",
      ru: "Вертикальные и горизонтальные снимки сохраняют пропорции.",
    },
  },
  "cta-bar": {
    name: "CtaBar",
    file: "marketing/cta-bar",
    props: `title="Not sure which beans to take?"
  action={{ label: "Ask a barista", href: "#contacts" }}`,
    note: {
      en: "Put it in the middle of a long page. Use Call to Action at the end.",
      ru: "Ставьте в середину длинной страницы. Для конца есть Call to Action.",
    },
  },
  "cta-signup": {
    name: "CtaSignup",
    file: "marketing/cta-signup",
    props: `title="New beans every month"
  signup={{ submit: "Subscribe", endpoint: "https://example.com/api/signup" }}`,
    note: {
      en: "The form sends email by POST. Without endpoint it only checks the address.",
      ru: "Форма отправляет поле email методом POST. Без endpoint она только проверяет адрес.",
    },
  },
  "footer-contacts": {
    name: "FooterContacts",
    file: "footers/footer-contacts",
    props: `brand="Arkelmo"
  contacts={[{ label: "+1 202 555 0147", href: "tel:+12025550147" }]}
  address="12 Baker Street"`,
    note: {
      en: "Made for a local business, where people look for the phone first.",
      ru: "Сделан для местного бизнеса, где первым делом ищут телефон.",
    },
  },
  "footer-line": {
    name: "FooterLine",
    file: "footers/footer-line",
    props: `brand="Arkelmo"
  links={[{ label: "Menu", href: "#menu" }]}`,
    note: {
      en: "Up to five links fit in one line.",
      ru: "В одну строку помещается до пяти ссылок.",
    },
  },
  "call-to-action": {
    name: "CallToAction",
    file: "marketing/call-to-action",
    props: `title="Take the beans home"
  action={{ label: "Choose a shop", href: "#locations" }}`,
    note: {
      en: "Colors come from primary and primary-foreground of your theme.",
      ru: "Цвета берутся из primary и primary-foreground вашей темы.",
    },
  },
}

function SectionDocs({ slug, locale }: { slug: string; locale: Locale }) {
  const l = labels[locale]
  const { name, file, props, note } = SECTIONS[slug]
  // Icons in the example come from lucide-react
  const icons = [...props.matchAll(/(?:icon: |icon=\{|<)([A-Z]\w+)/g)].map(
    (m) => m[1],
  )
  const iconImport = icons.length
    ? `import { ${[...new Set(icons)].sort().join(", ")} } from "lucide-react"\n`
    : ""
  return (
    <>
      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {l.installation}
        </h2>
        <InstallCommand packageName={`@gooseui/${slug}`} />
      </div>
      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {l.usage}
        </h2>
        <p>{note[locale]}</p>
        {props.startsWith("brand=") && <p>{demoBrand[locale]}</p>}
        <CodeBlock>{`${iconImport}import { ${name} } from "@/components/blocks/${file}"

<${name}
  ${props}
/>`}</CodeBlock>
      </div>
    </>
  )
}

const DOCS: Record<string, (props: { locale: Locale }) => ReactNode> = {
  "navigation-menu": NavigationMenuDocs,
  "header-mega-menu": MegaMenuDocs,
  "header-morphing": MorphingDocs,
  "tap-coin": TapCoinDocs,
  "pricing-table": PricingTableDocs,
  "collection-list": CollectionListDocs,
  "record-form": RecordFormDocs,
  "record-versions": RecordVersionsDocs,
}

/** Описание блока: установка, использование, примеры и пропсы. Null, если для блока его нет. */
export function BlockDocs({ slug, locale }: { slug: string; locale: Locale }) {
  if (Object.hasOwn(SECTIONS, slug))
    return <SectionDocs slug={slug} locale={locale} />
  const Docs = DOCS[slug]
  if (!Docs) return null
  return <Docs locale={locale} />
}
