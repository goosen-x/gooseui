import type { Page } from "@playwright/test"
export declare function checkPageDefaults(page: Page, options?: { maxLoadMs?: number; minTextSize?: number }): Promise<void>
export declare function checkDialog(page: Page, opener: import("@playwright/test").Locator): Promise<void>
