"use client"

import * as React from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"
import { Button } from "@/registry/gooseui/ui/button"
import {
  type CartItem,
  type CartLinkProps,
  CartPopover,
  type CartPopoverLabels,
} from "@/registry/gooseui/ui/cart-popover"

const IMAGES = {
  web: "/demo/corner-badge/course.webp",
  photo: "/demo/dynamic-grid-gallery/ocean.jpg",
  podcast: "/demo/corner-badge/product-headphones.webp",
}
type Id = keyof typeof IMAGES
const IDS = Object.keys(IMAGES) as Id[]

const en = {
  locale: "en-US",
  currency: "USD",
  nav: ["Courses", "Workshops", "About"],
  navLabel: "Arkelmo",
  add: "Add to cart",
  addName: "Add to cart: {title}",
  demoLink: "This is a demo, the link leads nowhere",
  products: {
    web: {
      title: "Web Development Basics",
      note: "Online course, 8 weeks",
      price: 180,
    },
    photo: {
      title: "Landscape Photography",
      note: "Weekend workshop, 2 days",
      price: 120,
    },
    podcast: {
      title: "Podcast Workbook",
      note: "Printed, 96 pages",
      price: 24,
    },
  },
  labels: {
    emptyText: "Courses and workbooks you add will appear here.",
  } as Partial<CartPopoverLabels>,
}

const content: Dict<typeof en> = {
  en,
  ru: {
    locale: "ru-RU",
    currency: "RUB",
    nav: ["Курсы", "Мастер-классы", "О нас"],
    navLabel: "Arkelmo",
    add: "В корзину",
    addName: "В корзину: {title}",
    demoLink: "Это пример, ссылка никуда не ведёт",
    products: {
      web: {
        title: "Основы веб-разработки",
        note: "Онлайн-курс, 8 недель",
        price: 18000,
      },
      photo: {
        title: "Пейзажная фотография",
        note: "Мастер-класс, 2 дня",
        price: 12000,
      },
      podcast: {
        title: "Тетрадь по подкастам",
        note: "Печатная, 96 страниц",
        price: 1900,
      },
    },
    labels: {
      title: "Корзина",
      count: {
        one: "{count} товар",
        few: "{count} товара",
        many: "{count} товаров",
      },
      subtotal: "Итого",
      checkout: "Оформить заказ",
      viewCart: "Открыть всю корзину",
      emptyTitle: "В корзине пусто",
      emptyText: "Здесь появятся курсы и тетради, которые вы добавите.",
      close: "Закрыть корзину",
      decrease: "Уменьшить количество: {title}",
      increase: "Увеличить количество: {title}",
      remove: "Удалить: {title}",
      changed: "{title}, количество {count}",
      removed: "{title}: удалено из корзины",
    },
  },
}

function useDemo(locale: Locale) {
  const t = content[locale]
  const item = (id: Id, quantity: number): CartItem => ({
    id,
    ...t.products[id],
    quantity,
    href: `#${id}`,
    image: IMAGES[id],
  })
  const props = {
    locale: t.locale,
    currency: t.currency,
    labels: t.labels,
    checkoutHref: "#checkout",
    cartHref: "#cart",
    renderLink: (props: CartLinkProps) => (
      <a
        {...props}
        onClick={(event) => {
          event.preventDefault()
          customToast.info(t.demoLink)
        }}
      />
    ),
  }
  return { t, item, props }
}

/** A small site: the header holds the cart, the cards below add to it */
export function CartPopoverHeaderDemo({ locale }: { locale: Locale }) {
  const { t, item, props } = useDemo(locale)
  const [items, setItems] = React.useState([item("web", 1), item("podcast", 2)])
  const price = new Intl.NumberFormat(t.locale, {
    style: "currency",
    currency: t.currency,
    maximumFractionDigits: 0,
  })

  const setQuantity = (id: string, quantity: number) =>
    setItems((all) =>
      all.map((it) => (it.id === id ? { ...it, quantity } : it)),
    )
  const add = (id: Id) => {
    const inCart = items.find((it) => it.id === id)
    if (inCart) setQuantity(id, inCart.quantity + 1)
    else setItems([...items, item(id, 1)])
  }

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-xl border bg-background">
      <div className="flex h-14 items-center gap-6 border-b px-4">
        <span className="flex items-center gap-2 font-semibold">
          <DemoLogo className="size-6" />
          Arkelmo
        </span>
        <span className="flex gap-5 text-sm text-muted-foreground max-sm:hidden">
          {t.nav.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </span>
        <CartPopover
          {...props}
          items={items}
          onQuantityChange={setQuantity}
          onRemove={(id) => setItems((all) => all.filter((it) => it.id !== id))}
          className="-me-2 ms-auto"
        />
      </div>
      <ul className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-3">
        {IDS.map((id) => {
          const product = t.products[id]
          return (
            <li
              key={id}
              className="flex gap-3 sm:flex-col [&>img]:size-22 [&>img]:shrink-0 [&>img]:rounded-lg [&>img]:object-cover sm:[&>img]:h-40 sm:[&>img]:w-full"
            >
              <img src={IMAGES[id]} alt="" />
              <div className="flex min-w-0 flex-1 flex-col text-sm">
                <p className="font-medium">{product.title}</p>
                <p className="text-xs leading-4.5 text-muted-foreground">
                  {product.note}
                </p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 pt-2 sm:pt-3">
                  <span className="tabular-nums">
                    {price.format(product.price)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={t.addName.replace("{title}", product.title)}
                    onClick={() => add(id)}
                  >
                    {t.add}
                  </Button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** The component keeps the cart itself */
export function CartPopoverDemo({ locale }: { locale: Locale }) {
  const { item, props } = useDemo(locale)
  return (
    <CartPopover
      {...props}
      defaultItems={[item("web", 1), item("photo", 1), item("podcast", 2)]}
    />
  )
}

export function CartPopoverEmptyDemo({ locale }: { locale: Locale }) {
  const { props } = useDemo(locale)
  return <CartPopover {...props} />
}
