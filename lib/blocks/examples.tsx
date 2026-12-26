import type { ComponentType } from "react"
import {
  HeaderFloatingSplitDemo,
  HeaderMegaMenuFullDemo,
} from "@/components/blocks/header-demos"
import type { Localized } from "@/i18n/dict"

/** One more look of a block, shown on its page under the main preview. */
export interface BlockExample {
  /** Id of the preview page: the block id and a suffix */
  id: string
  title: Localized
  text: Localized
  code: string
  Component: ComponentType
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
  ],
}

export const getBlockExamples = (blockId: string) => examples[blockId] ?? []

/** The block that owns the example, and the example itself */
export function findBlockExample(id: string) {
  for (const [blockId, list] of Object.entries(examples)) {
    const example = list.find((item) => item.id === id)
    if (example) return { blockId, example }
  }
}
