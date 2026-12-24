/**
 * Where each header block came from and how much room its live preview needs.
 * Used by the overview page /docs/blocks/all-headers.
 */

import type { Localized } from "@/i18n/dict"

export interface HeaderShot {
  src: string
  width: number
  height: number
}

export interface HeaderSource {
  blockId: string
  /** Short label for the site the header was taken from */
  source: Localized
  /** Public domain, only for our own sites */
  site?: string
  /** Screenshots of the header on the site: desktop 1440, mobile 390, open mobile menu */
  shots?: { desktop: HeaderShot; mobile: HeaderShot; menu?: HeaderShot }
  note?: Localized
}

export interface HeaderFrameSize {
  /** Header height in px at 1440 and 390 wide, measured with the menus closed */
  compact: [desktop: number, mobile: number]
  /** Frame height at 1440 wide with room for dropdowns and panels */
  expanded: number
}

const DIR = "/blocks/header-sources"

function shots(
  slug: string,
  desktop: number,
  mobile: number,
  withMenu = false,
): NonNullable<HeaderSource["shots"]> {
  return {
    desktop: { src: `${DIR}/${slug}-d.jpg`, width: 1440, height: desktop },
    mobile: { src: `${DIR}/${slug}-m.jpg`, width: 390, height: mobile },
    menu: withMenu
      ? { src: `${DIR}/${slug}-menu.jpg`, width: 390, height: 844 }
      : undefined,
  }
}

/** Blocks collected from the sites, in catalog order */
export const HEADER_SOURCES: HeaderSource[] = [
  {
    blockId: "header-12",
    source: { en: "Image tools site", ru: "Сайт с инструментами для картинок" },
    site: "pixeltool.pro",
    shots: shots("pixeltool", 137, 97),
  },
  {
    blockId: "header-13",
    source: { en: "GooseUI docs", ru: "Документация GooseUI" },
    site: "gooseui.pro",
    shots: shots("gooseui", 76, 76),
  },
  {
    blockId: "header-14",
    source: { en: "Studio site", ru: "Сайт студии" },
    site: "gooselabs.ru",
    shots: shots("gooselabs", 91, 136, true),
  },
  {
    blockId: "header-15",
    source: { en: "Portfolio", ru: "Портфолио" },
    site: "portfolio.gooselabs.ru",
    shots: shots("portfolio", 81, 81),
  },
  {
    blockId: "header-16",
    source: { en: "Quiz site", ru: "Сайт с тестами" },
    site: "skillquiz.ru",
    shots: shots("skillquiz", 81, 81, true),
  },
  {
    blockId: "header-17",
    source: { en: "Word games site", ru: "Сайт словесных игр" },
    site: "naborslova.ru",
    shots: shots("naborslova", 95, 92, true),
  },
  {
    blockId: "header-18",
    source: { en: "Browser arcade", ru: "Браузерная аркада" },
    site: "arcade.gooselabs.ru",
    shots: shots("arcade", 92, 84),
  },
  {
    blockId: "header-19",
    source: { en: "Metal supplier store", ru: "Магазин металлопроката" },
  },
  {
    blockId: "header-20",
    source: { en: "Business school", ru: "Бизнес-школа" },
  },
  {
    blockId: "header-21",
    source: {
      en: "Business media, modelled on a news site",
      ru: "Деловое медиа, по образцу новостного сайта",
    },
    note: {
      en: "Restored from an earlier version of the site: the live site now has a simpler header.",
      ru: "Восстановлен по прежней версии сайта: сейчас там упрощённый хедер.",
    },
  },
  {
    blockId: "header-22",
    source: {
      en: "Psychologist matching service",
      ru: "Сервис подбора психолога",
    },
  },
]

export const HEADER_FRAMES: Record<string, HeaderFrameSize> = {
  "header-01": { compact: [57, 58], expanded: 120 },
  "header-02": { compact: [65, 66], expanded: 120 },
  "header-03": { compact: [65, 66], expanded: 160 },
  "header-04": { compact: [61, 101], expanded: 280 },
  "header-05": { compact: [57, 102], expanded: 460 },
  "header-11": { compact: [416, 416], expanded: 420 },
  "header-12": { compact: [121, 121], expanded: 520 },
  "header-13": { compact: [57, 57], expanded: 560 },
  "header-14": { compact: [98, 94], expanded: 420 },
  "header-15": { compact: [65, 65], expanded: 380 },
  "header-16": { compact: [128, 128], expanded: 220 },
  "header-17": { compact: [74, 64], expanded: 420 },
  "header-18": { compact: [68, 68], expanded: 640 },
  "header-19": { compact: [82, 82], expanded: 420 },
  "header-20": { compact: [236, 136], expanded: 520 },
  "header-21": { compact: [81, 59], expanded: 560 },
  "header-22": { compact: [65, 65], expanded: 160 },
}
