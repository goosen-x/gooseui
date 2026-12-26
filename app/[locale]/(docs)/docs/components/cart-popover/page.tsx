import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  CartPopoverDemo,
  CartPopoverEmptyDemo,
  CartPopoverHeaderDemo,
} from "./cart-popover-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Cart Popover",
  description:
    "Cart button for a header with an item counter that opens the cart right there",
  intro:
    "A cart button for a site header. It shows how many items are in the cart, and pressing it opens the cart without leaving the page: quantities, removal, subtotal and checkout. On a wide screen the cart opens under the button, on a phone it comes up from the bottom as a sheet.",
  browserSupport: "Browser Support",
  supportPopover:
    "Opens the cart under the button and closes it on Escape or a click outside.",
  supportDialog:
    "On a phone the same element opens as a modal sheet, so the page behind it cannot be reached.",
  supportAnchor:
    "Keeps the cart under the button. Without it a small script sets the position.",
  supportClosedby:
    "Closes the sheet on a tap outside. Without it the component handles the tap.",
  supportStarting: "Animates opening. Without it the cart appears at once.",
  supportTransition:
    "Animates closing. Without it the cart disappears at once.",
  preview: "Preview",
  previewText:
    "Add something to the cart and press the button in the header. The page keeps the items here and passes them to the cart.",
  installation: "Installation",
  usage: "Usage",
  usageText:
    "With defaultItems the component keeps the cart itself, which is enough for a small site or a prototype. Put it on the right side of the header: the button is a 2.5rem square and takes the text colour around it.",
  examples: "Examples",
  threeTitle: "Three items",
  threeText:
    "The button works anywhere, not only in a header. If there is little room below it, the cart opens above.",
  emptyTitle: "Empty cart",
  emptyText:
    "Without items the counter is hidden and the cart says that it is empty. The same view appears after the last item is removed.",
  controlledTitle: "Your own cart state",
  controlledText:
    "Pass items together with onQuantityChange and onRemove when the cart lives in your store or on the server. The component shows what you pass, so it also waits for a slow answer. Without a handler the matching buttons are not shown.",
  currencyTitle: "Currency, language and links",
  currencyText:
    "currency and locale go to Intl.NumberFormat, so any currency works. Prices are added up in cents: 0.1 and 0.2 make exactly 0.3. Texts are changed with labels, plural forms follow the rules of the locale. renderLink takes the link component of your router.",
  props: "Props",
  pItems: "Items of a controlled cart. Changes come through the handlers",
  pDefaultItems: "First items of a cart that the component keeps itself",
  pOnQuantityChange: "Called with the new quantity",
  pOnRemove: "Called when an item is removed",
  pCurrency: "Currency code, ISO 4217",
  pLocale: "Language tag for prices and plural forms",
  pCheckoutHref: "Address of the checkout button",
  pCartHref: "Address of the full cart page. Adds a second link",
  pLabels: "All texts of the component, any part of them can be replaced",
  pRenderLink: "Renders the links, for example with next/link",
  pClassName: "Classes of the button wrapper: size, margin, text colour",
  itemText: "What an item consists of:",
  features: "Features",
  featureList: [
    [
      "Focus stays where you need it",
      "opening moves it to the cart, closing returns it to the button. After an item is removed it goes to the next one, and from the last one to the cart itself",
    ],
    [
      "Nothing jumps",
      "the cart changes its height smoothly when an item leaves, long lists scroll inside, digits have equal width",
    ],
    [
      "Screen readers",
      "the button says how many items there are, a changed quantity and a removed item are read out politely",
    ],
    [
      "Phone",
      "buttons are 2.75rem high, the page behind the sheet does not scroll",
    ],
    [
      "Counter",
      "bumps a little when the number changes and shows 99+ for a hundred and more",
    ],
    [
      "Less motion",
      "all animations are off when the system asks for reduced motion",
    ],
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Cart Popover",
    description:
      "Кнопка корзины для шапки со счётчиком товаров, которая открывает корзину на месте",
    intro:
      "Кнопка корзины для шапки сайта. Она показывает, сколько товаров добавлено, а по нажатию открывает корзину, не уводя со страницы: количество, удаление, сумма и переход к оформлению. На широком экране корзина открывается под кнопкой, на телефоне выезжает снизу на всю ширину.",
    browserSupport: "Поддержка браузеров",
    supportPopover:
      "Открывает корзину под кнопкой, закрывает по Escape и по нажатию снаружи.",
    supportDialog:
      "На телефоне тот же элемент открывается как модальное окно, и страница за ним недоступна.",
    supportAnchor:
      "Держит корзину под кнопкой. Без этой возможности место считает небольшой скрипт.",
    supportClosedby:
      "Закрывает панель по касанию снаружи. Без этой возможности касание обрабатывает сам компонент.",
    supportStarting:
      "Анимирует открытие. Без этой возможности корзина появляется сразу.",
    supportTransition:
      "Анимирует закрытие. Без этой возможности корзина исчезает сразу.",
    preview: "Превью",
    previewText:
      "Добавьте что-нибудь в корзину и нажмите кнопку в шапке. Товары здесь хранит страница и передаёт их корзине.",
    installation: "Установка",
    usage: "Использование",
    usageText:
      "С defaultItems компонент ведёт корзину сам, этого хватает для небольшого сайта или прототипа. Поставьте его в правую часть шапки: кнопка занимает квадрат 2.5rem и берёт цвет текста вокруг.",
    examples: "Примеры",
    threeTitle: "Три товара",
    threeText:
      "Кнопка работает где угодно, не только в шапке. Если под ней мало места, корзина откроется сверху.",
    emptyTitle: "Пустая корзина",
    emptyText:
      "Когда товаров нет, счётчик скрыт, а в корзине написано, что она пуста. То же самое появляется после удаления последнего товара.",
    controlledTitle: "Своё состояние корзины",
    controlledText:
      "Передайте items вместе с onQuantityChange и onRemove, если корзина хранится в вашем состоянии или на сервере. Компонент показывает то, что вы передали, поэтому спокойно ждёт и медленный ответ. Если обработчика нет, соответствующих кнопок тоже не будет.",
    currencyTitle: "Валюта, язык и ссылки",
    currencyText:
      "currency и locale уходят в Intl.NumberFormat, поэтому подойдёт любая валюта. Цены складываются в копейках: 0,1 и 0,2 дают ровно 0,3. Тексты меняются через labels, а формы слов выбираются по правилам языка. В renderLink можно передать компонент ссылки вашего роутера.",
    props: "Пропсы",
    pItems:
      "Товары, если корзиной управляете вы. Изменения приходят в обработчики",
    pDefaultItems: "Начальные товары, если корзину ведёт сам компонент",
    pOnQuantityChange: "Вызывается с новым количеством",
    pOnRemove: "Вызывается при удалении товара",
    pCurrency: "Код валюты по ISO 4217",
    pLocale: "Язык для цен и форм слов",
    pCheckoutHref: "Адрес кнопки оформления",
    pCartHref: "Адрес страницы корзины. Добавляет вторую ссылку",
    pLabels: "Все тексты компонента, можно заменить любую часть",
    pRenderLink: "Рисует ссылки, например через next/link",
    pClassName: "Классы обёртки кнопки: размер, отступ, цвет текста",
    itemText: "Из чего состоит товар:",
    features: "Возможности",
    featureList: [
      [
        "Фокус не теряется",
        "при открытии он переходит в корзину, при закрытии возвращается на кнопку. После удаления товара встаёт на следующий, а после последнего на саму корзину",
      ],
      [
        "Ничего не прыгает",
        "когда товар исчезает, высота меняется плавно, длинный список прокручивается внутри, цифры одной ширины",
      ],
      [
        "Программы чтения с экрана",
        "кнопка сообщает число товаров, новое количество и удаление зачитываются, не перебивая",
      ],
      [
        "Телефон",
        "кнопки высотой 2.75rem, страница под панелью не прокручивается",
      ],
      [
        "Счётчик",
        "слегка подпрыгивает, когда число меняется, а начиная со ста показывает 99+",
      ],
      [
        "Меньше движения",
        "если в системе включено уменьшение движения, анимаций нет",
      ],
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/cart-popover",
    title: t.title,
    description: t.description,
  })
}

export default async function CartPopoverPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const loc = locale as Locale
  const t = content[loc]

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "popover", description: t.supportPopover },
            { featureId: "dialog", description: t.supportDialog },
            { featureId: "anchor-positioning", description: t.supportAnchor },
            { featureId: "dialog-closedby", description: t.supportClosedby },
            { featureId: "starting-style", description: t.supportStarting },
            {
              featureId: "transition-behavior",
              description: t.supportTransition,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8 sm:px-8 sm:py-12">
            <CartPopoverHeaderDemo locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="cart-popover" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.usageText}</p>
          <UsageCode
            slug="cart-popover"
            react={`import { CartPopover } from "@/components/ui/cart-popover"

export function SiteHeader() {
  return (
    <header className="flex h-14 items-center border-b px-4">
      <a href="/">Arkelmo</a>
      <CartPopover
        className="ms-auto"
        checkoutHref="/checkout"
        cartHref="/cart"
        defaultItems={[
          {
            id: "web",
            title: "Web Development Basics",
            note: "Online course, 8 weeks",
            price: 180,
            quantity: 1,
            href: "/courses/web",
            image: "/courses/web.webp",
          },
          { id: "podcast", title: "Podcast Workbook", price: 24, quantity: 2 },
        ]}
      />
    </header>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.threeTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.threeText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <CartPopoverDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<CartPopover checkoutHref="/checkout" cartHref="/cart" defaultItems={items} />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.emptyTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.emptyText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <CartPopoverEmptyDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<CartPopover
  checkoutHref="/checkout"
  labels={{ emptyText: "Courses and workbooks you add will appear here." }}
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.controlledTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.controlledText}
              </p>
              <CodeBlock>{`"use client"

const [items, setItems] = React.useState<CartItem[]>([])

<CartPopover
  checkoutHref="/checkout"
  items={items}
  onQuantityChange={(id, quantity) =>
    setItems((all) => all.map((it) => (it.id === id ? { ...it, quantity } : it)))
  }
  onRemove={(id) => setItems((all) => all.filter((it) => it.id !== id))}
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.currencyTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.currencyText}
              </p>
              <CodeBlock>{`import Link from "next/link"

<CartPopover
  checkoutHref="/kasse"
  items={items}
  currency="EUR"
  locale="de-DE"
  labels={{
    title: "Warenkorb",
    count: { one: "{count} Artikel", other: "{count} Artikel" },
    checkout: "Zur Kasse",
    remove: "{title} entfernen",
  }}
  renderLink={(props) => <Link {...props} />}
/>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "checkoutHref",
              type: "string",
              description: t.pCheckoutHref,
            },
            { name: "items", type: "CartItem[]", description: t.pItems },
            {
              name: "defaultItems",
              type: "CartItem[]",
              default: "[]",
              description: t.pDefaultItems,
            },
            {
              name: "onQuantityChange",
              type: "(id: string, quantity: number) => void",
              description: t.pOnQuantityChange,
            },
            {
              name: "onRemove",
              type: "(id: string) => void",
              description: t.pOnRemove,
            },
            {
              name: "currency",
              type: "string",
              default: '"USD"',
              description: t.pCurrency,
            },
            {
              name: "locale",
              type: "string",
              default: '"en-US"',
              description: t.pLocale,
            },
            { name: "cartHref", type: "string", description: t.pCartHref },
            {
              name: "labels",
              type: "Partial<CartPopoverLabels>",
              description: t.pLabels,
            },
            {
              name: "renderLink",
              type: "(props: CartLinkProps) => ReactNode",
              description: t.pRenderLink,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{t.itemText}</p>
          <CodeBlock>{`type CartItem = {
  id: string
  title: string
  price: number // of one piece
  quantity: number
  href?: string
  image?: ReactNode // a URL or an element such as next/image
  note?: ReactNode
  max?: number // with max: 1 the stepper is not shown
}`}</CodeBlock>
        </div>

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-inside list-disc space-y-2 text-muted-foreground">
            {t.featureList.map(([title, text]) => (
              <li key={title}>
                <strong className="text-foreground">{title}</strong>: {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
