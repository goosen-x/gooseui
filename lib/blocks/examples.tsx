import type { ComponentType } from "react"
import {
  HeaderFloatingCartDemo,
  HeaderFloatingSplitDemo,
  HeaderMegaMenuContactDemo,
  HeaderMegaMenuFullDemo,
  HeaderRevealContactDemo,
  HeaderTwoTierShopDemo,
} from "@/components/blocks/header-demos"
import type { Localized } from "@/i18n/dict"
import { getNavItemBySlug } from "@/lib/config/docs-navigation"
import { LABS_ENABLED } from "@/lib/config/features"

/** One more look of a block, shown on its page under the main preview. */
export interface BlockExample {
  /** Id of the preview page: the block id and a suffix */
  id: string
  title: Localized
  text: Localized
  code: string
  Component: ComponentType
  /** Components it is put together from. While one is a draft, the example is too */
  uses?: string[]
}

const examples: Record<string, BlockExample[]> = {
  "header-05": [
    {
      id: "header-05-full",
      title: { en: "Shelf from edge to edge", ru: "Полка от края до края" },
      text: {
        en: "For a magazine or a site with many sections: the same menu grows out of the bar and takes the whole width.",
        ru: "Для журнала или сайта с большим числом разделов: то же меню выезжает из хедера и занимает всю ширину.",
      },
      code: `<HeaderMegaMenu
  panel="full"
  labels={{ menu: "Sections", cta: "Subscribe" }}
  signInHref={null}
  categories={sections}
/>`,
      Component: HeaderMegaMenuFullDemo,
    },
    {
      id: "header-05-contact",
      title: { en: "With a contact form", ru: "С формой заявки" },
      text: {
        en: "The button opens a short form right in the header. The form is Contact Popover, a separate component: put it into `tools` of any header.",
        ru: "Кнопка открывает короткую форму прямо в шапке. Форма это отдельный компонент Contact Popover, его можно передать в `tools` любого хедера.",
      },
      code: `<HeaderMegaMenu
  signInHref={null}
  ctaHref={null}
  tools={
    <ContactPopover size="sm" endpoint="/api/contact">
      Get a call
    </ContactPopover>
  }
/>`,
      Component: HeaderMegaMenuContactDemo,
      uses: ["contact-popover"],
    },
  ],
  "header-14": [
    {
      id: "header-14-split",
      title: { en: "Two parts", ru: "Из двух частей" },
      text: {
        en: "The logo with links and the buttons are separate capsules, and the page shows between them.",
        ru: "Логотип со ссылками и кнопки лежат в отдельных капсулах, между ними видна страница.",
      },
      code: "<HeaderFloating split overlay />",
      Component: HeaderFloatingSplitDemo,
    },
    {
      id: "header-14-cart",
      title: { en: "With a cart", ru: "С корзиной" },
      text: {
        en: "Press the cart to open it right there. The cart is Cart Popover, a separate component: put it into `tools` of any header.",
        ru: "Нажмите на корзину, и она откроется тут же. Корзина это отдельный компонент Cart Popover, его можно передать в `tools` любого хедера.",
      },
      code: `<HeaderFloating
  overlay
  ctaHref={null}
  tools={<CartPopover items={items} checkoutHref="/checkout" />}
/>`,
      Component: HeaderFloatingCartDemo,
      uses: ["cart-popover"],
    },
  ],
  "header-20": [
    {
      id: "header-20-shop",
      title: { en: "With a banner and a cart", ru: "С плашкой и корзиной" },
      text: {
        en: "The strip on top is Announcement Bar, it stands above any header. The cart is Cart Popover in `tools`.",
        ru: "Полоса наверху это Announcement Bar, она ставится над любым хедером. Корзина это Cart Popover в `tools`.",
      },
      code: `<AnnouncementBar
  badge="−30%"
  action={<a href="/courses">See courses</a>}
  storageKey="winter-sale"
>
  Winter sale on all courses
</AnnouncementBar>
<HeaderTwoTier
  tools={<CartPopover items={items} checkoutHref="/checkout" />}
/>`,
      Component: HeaderTwoTierShopDemo,
      uses: ["announcement-bar", "cart-popover"],
    },
  ],
  "header-23": [
    {
      id: "header-23-contact",
      title: { en: "With a contact form", ru: "С формой заявки" },
      text: {
        en: "The form is at hand on a long page: scroll up a little and press the button in the bar.",
        ru: "Форма под рукой на длинной странице: прокрутите чуть вверх и нажмите кнопку в шапке.",
      },
      code: `<HeaderReveal
  cta={null}
  tools={<ContactPopover endpoint="/api/contact">Get a call</ContactPopover>}
/>`,
      Component: HeaderRevealContactDemo,
      uses: ["contact-popover"],
    },
  ],
}

export const getBlockExamples = (blockId: string) =>
  (examples[blockId] ?? []).filter(
    ({ uses = [] }) =>
      LABS_ENABLED || uses.every((slug) => !getNavItemBySlug(slug)?.isDraft),
  )

/** The block that owns the example, and the example itself */
export function findBlockExample(id: string) {
  for (const blockId of Object.keys(examples)) {
    const example = getBlockExamples(blockId).find((item) => item.id === id)
    if (example) return { blockId, example }
  }
}
