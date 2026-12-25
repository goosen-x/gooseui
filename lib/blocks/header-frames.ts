/** How much room the live preview of each header needs on /docs/blocks/all-headers. */

export interface HeaderFrameSize {
  /** Header height in px at 1440 and 390 wide, measured with the menus closed */
  compact: [desktop: number, mobile: number]
  /** Frame height at 1440 wide with room for dropdowns and panels */
  expanded: number
}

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
