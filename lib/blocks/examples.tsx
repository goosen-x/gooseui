import type { ComponentType } from "react"
import { HeaderFloatingSplitDemo } from "@/components/blocks/header-demos"
import type { Localized } from "@/i18n/dict"

/** One more look of a block, shown on its page under the main preview. */
export interface BlockExample {
  /** Id of the preview page: the block id and a suffix */
  id: string
  title: Localized
  text: Localized
  code: string
  /** Height of the preview in px */
  height: number
  Component: ComponentType
}

const examples: Record<string, BlockExample[]> = {
  "header-14": [
    {
      id: "header-14-split",
      title: { en: "Two parts", ru: "Из двух частей" },
      text: {
        en: "The logo with links and the buttons are separate capsules, and the page shows between them.",
        ru: "Логотип со ссылками и кнопки лежат в отдельных капсулах, между ними видна страница.",
      },
      code: "<HeaderFloating split overlay />",
      height: 460,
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
