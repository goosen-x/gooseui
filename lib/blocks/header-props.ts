import type { HeaderFloatingProps } from "@/registry/gooseui/blocks/headers/header-floating"
import type { HeaderShopProps } from "@/registry/gooseui/blocks/headers/header-shop"
import type { HeaderTwoTierProps } from "@/registry/gooseui/blocks/headers/header-two-tier"
import type { HeaderId } from "./catalog"
import { checkVariant } from "./compatibility"
import { type HeaderContent, linkHref } from "./contracts/header"

const menu = {
  en: {
    home: "Home",
    nav: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuTitle: "Menu",
    menuDescription: "Site navigation",
  },
  ru: {
    home: "На главную",
    nav: "Основная навигация",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    menuTitle: "Меню",
    menuDescription: "Разделы сайта",
  },
}

function link(
  item: HeaderContent["links"][number] | NonNullable<HeaderContent["cta"]>,
) {
  return { label: item.label, href: linkHref(item.target) }
}

// No JSX or callbacks here. The renderer supplies the logo and live cart count.
export function headerProps(
  id: HeaderId,
  content: HeaderContent,
  locale: "en" | "ru",
) {
  const issues = checkVariant(id, content)
  if (issues.length)
    throw new Error(
      issues.map((issue) => issue.code + " " + issue.path).join(", "),
    )
  const { brand, links, phone, cta, services, signIn } = content
  const labels = {
    ...menu[locale],
    cart: locale === "ru" ? "Корзина" : "Cart",
    search: locale === "ru" ? "Поиск" : "Search",
  }
  const common = {
    brand: brand.name,
    homeHref: brand.href,
    cartHref: content.cart?.href ?? null,
    searchAction: content.searchAction ?? null,
  }
  const nav = links.map(link)
  switch (id) {
    case "header-14":
      return {
        id,
        props: {
          ...common,
          links: nav,
          phone: phone ?? null,
          signIn: signIn ?? null,
          services:
            services?.links.map((item) => ({
              title: item.label,
              href: linkHref(item.target),
            })) ?? [],
          ctaHref: cta ? linkHref(cta.target) : null,
          labels: {
            ...labels,
            navigation: labels.nav,
            services: services?.label,
            cta: cta?.label,
          },
        } satisfies HeaderFloatingProps,
      } as const
    case "header-20":
      return {
        id,
        props: {
          ...common,
          nav,
          partner: null,
          email: null,
          callHref: phone?.href ?? null,
          cta: cta ? link(cta) : null,
          signInHref: signIn?.href ?? null,
          catalog: services
            ? [
                {
                  id: "services",
                  label: services.label,
                  links: services.links.map(link),
                },
              ]
            : [],
          promo: null,
          labels: {
            ...labels,
            call: phone?.label,
            signIn: signIn?.label,
            catalog: services?.label,
            contacts: locale === "ru" ? "Контакты" : "Contacts",
          },
        } satisfies HeaderTwoTierProps,
      } as const
    default:
      return {
        id,
        props: {
          ...common,
          links: nav,
          ...(id === "header-19" ? { tagline: "", cartCount: 0 } : {}),
          phone: phone ?? null,
          signIn: signIn ?? null,
          cta: cta ? link(cta) : null,
          services: services
            ? { label: services.label, links: services.links.map(link) }
            : null,

          labels,
        } satisfies HeaderShopProps,
      } as const
  }
}
