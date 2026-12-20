/**
 * Block components registry
 *
 * Maps block IDs to their React components for dynamic rendering.
 * This allows the preview system to render blocks by ID.
 */

import type { ComponentType } from "react"
import { HeaderMorphingDemo } from "@/components/blocks/block-demos"
import { NavigationMenuDemo } from "@/components/blocks/navigation-menu-demo"
import { PricingTableDemo } from "@/components/blocks/pricing-table-demo"
// ===== BRANDS =====
import {
  BrandsCarousel,
  BrandsCarouselDouble,
} from "@/registry/gooseui/blocks/brands/brands-carousel"
// ===== FAQ =====
import { FAQAccordion } from "@/registry/gooseui/blocks/faq/faq-accordion"
import { FooterColumns } from "@/registry/gooseui/blocks/footers/footer-columns"
import { FooterNewsletter } from "@/registry/gooseui/blocks/footers/footer-newsletter"
// ===== FOOTERS =====
import { FooterSimple } from "@/registry/gooseui/blocks/footers/footer-simple"
import { HeaderAnnouncement } from "@/registry/gooseui/blocks/headers/header-announcement"
import { HeaderAuth } from "@/registry/gooseui/blocks/headers/header-auth"
import { HeaderCapsule } from "@/registry/gooseui/blocks/headers/header-capsule"
import { HeaderCentered } from "@/registry/gooseui/blocks/headers/header-centered"
import { HeaderCobrand } from "@/registry/gooseui/blocks/headers/header-cobrand"
import { HeaderDocs } from "@/registry/gooseui/blocks/headers/header-docs"
import { HeaderFloating } from "@/registry/gooseui/blocks/headers/header-floating"
import { HeaderGame } from "@/registry/gooseui/blocks/headers/header-game"
// ===== HEADERS =====
import { HeaderMegaMenu } from "@/registry/gooseui/blocks/headers/header-mega-menu"
import { HeaderNewsroom } from "@/registry/gooseui/blocks/headers/header-newsroom"
import { HeaderPortfolio } from "@/registry/gooseui/blocks/headers/header-portfolio"
import { HeaderShop } from "@/registry/gooseui/blocks/headers/header-shop"
import { HeaderSimple } from "@/registry/gooseui/blocks/headers/header-simple"
import { HeaderTwoTier } from "@/registry/gooseui/blocks/headers/header-two-tier"
import { HeaderWithCta } from "@/registry/gooseui/blocks/headers/header-with-cta"
// ===== HERO =====
import { HeroClassic } from "@/registry/gooseui/blocks/hero/hero-classic"
import { HeroSplit } from "@/registry/gooseui/blocks/hero/hero-split"
// ===== SERVICES =====
import {
  ServicesGrid,
  ServicesMarquee,
} from "@/registry/gooseui/blocks/services/services-marquee"
// ===== WEB3 =====
import { TapToEarn } from "@/registry/gooseui/blocks/web3/tap-coin"

/**
 * Component registry mapping block IDs to React components
 */
export const blocksComponents: Record<string, ComponentType> = {
  // Headers
  "header-01": HeaderSimple,
  "header-02": HeaderWithCta,
  "header-03": HeaderAuth,
  "header-04": NavigationMenuDemo,
  "header-05": HeaderMegaMenu,
  "header-11": HeaderMorphingDemo,
  "header-12": HeaderAnnouncement,
  "header-13": HeaderDocs,
  "header-14": HeaderFloating,
  "header-15": HeaderPortfolio,
  "header-16": HeaderCentered,
  "header-17": HeaderCapsule,
  "header-18": HeaderGame,
  "header-19": HeaderShop,
  "header-20": HeaderTwoTier,
  "header-21": HeaderNewsroom,
  "header-22": HeaderCobrand,

  // Web3
  "web3-04": TapToEarn,

  // Marketing
  "marketing-02": PricingTableDemo,

  // Footers
  "footer-01": FooterSimple,
  "footer-02": FooterColumns,
  "footer-03": FooterNewsletter,

  // Hero
  "hero-01": HeroClassic,
  "hero-02": HeroSplit,

  // Brands
  "brands-01": BrandsCarousel,
  "brands-02": BrandsCarouselDouble,

  // Services
  "services-01": ServicesMarquee,
  "services-02": ServicesGrid,

  // FAQ
  "faq-01": FAQAccordion,
}

/**
 * Get component by block ID
 */
export function getBlockComponent(id: string): ComponentType | undefined {
  return blocksComponents[id]
}

/**
 * Check if block has a component
 */
export function hasBlockComponent(id: string): boolean {
  return id in blocksComponents
}

/**
 * Get all registered block IDs
 */
export function getRegisteredBlockIds(): string[] {
  return Object.keys(blocksComponents)
}
