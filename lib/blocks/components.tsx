/**
 * Block components registry
 *
 * Maps block IDs to their React components for dynamic rendering.
 * This allows the preview system to render blocks by ID.
 */

import type { ComponentType } from "react"
import {
  CollectionListDemo,
  RecordFormDemo,
  RecordVersionsDemo,
} from "@/components/blocks/admin-demo"
import { HeaderMorphingDemo } from "@/components/blocks/block-demos"
// ===== HERO =====
import { HeroClassicDemo, HeroSplitDemo } from "@/components/blocks/hero-demos"
import { NavigationMenuDemo } from "@/components/blocks/navigation-menu-demo"
import { PricingTableDemo } from "@/components/blocks/pricing-table-demo"
import {
  CallToActionDemo,
  ContactFormDemo,
  FaqSplitDemo,
  FeatureBentoDemo,
  FeatureListDemo,
  HeroCenteredDemo,
  HeroCoverDemo,
  KeyNumbersDemo,
  LocationsDemo,
  LogoRowDemo,
  PhotoGalleryDemo,
  PlansDemo,
  PriceListDemo,
  ReviewsGridDemo,
  StepsDemo,
  StoryDemo,
} from "@/components/blocks/section-demos"
import {
  ContactCardsDemo,
  ContactPhotoDemo,
  CtaBarDemo,
  CtaSignupDemo,
  FaqAccordionDemo,
  FaqCardsDemo,
  FaqColumnsDemo,
  FeaturePhotoDemo,
  FeatureSplitDemo,
  FeatureTableDemo,
  FooterColumnsDemo,
  FooterContactsDemo,
  FooterLineDemo,
  FooterNewsletterDemo,
  FooterSimpleDemo,
  GalleryCaptionsDemo,
  GalleryStripDemo,
  HeroSignupDemo,
  HeroWideDemo,
  LocationListDemo,
  LocationMapDemo,
  LogoGridDemo,
  LogoMarqueeDemo,
  NumbersBesideDemo,
  NumbersPanelDemo,
  PlanPickerDemo,
  PlanRowsDemo,
  PriceCardsDemo,
  PriceTableDemo,
  ReviewColumnsDemo,
  ReviewSliderDemo,
  StepCardsDemo,
  StepTimelineDemo,
  StoryPanelDemo,
  StoryWideDemo,
  TeamGridDemo,
  TeamListDemo,
  TeamPortraitsDemo,
} from "@/components/blocks/section-variants"
// ===== BRANDS =====
import {
  BrandsCarousel,
  BrandsCarouselDouble,
} from "@/registry/gooseui/blocks/brands/brands-carousel"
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
  "footer-01": FooterSimpleDemo,
  "footer-02": FooterColumnsDemo,
  "footer-03": FooterNewsletterDemo,

  // Hero
  "hero-16": HeroCenteredDemo,
  "hero-15": HeroCoverDemo,
  "hero-01": HeroClassicDemo,
  "hero-02": HeroSplitDemo,

  // Admin
  "dashboard-02": CollectionListDemo,
  "dashboard-03": RecordFormDemo,
  "dashboard-04": RecordVersionsDemo,

  // Brands
  "brands-01": BrandsCarousel,
  "brands-02": BrandsCarouselDouble,

  // Site sections
  "prices-01": PriceListDemo,
  "benefits-01": FeatureListDemo,
  "benefits-02": FeatureBentoDemo,
  "steps-01": StepsDemo,
  "numbers-01": KeyNumbersDemo,
  "faq-02": FaqSplitDemo,
  "logos-01": LogoRowDemo,
  "plans-01": PlansDemo,
  "contact-01": ContactFormDemo,
  "team-01": TeamGridDemo,
  "locations-01": LocationsDemo,
  "story-01": StoryDemo,
  "gallery-01": PhotoGalleryDemo,
  "reviews-01": ReviewsGridDemo,
  "cta-01": CallToActionDemo,
  "hero-17": HeroSignupDemo,
  "hero-18": HeroWideDemo,
  "benefits-03": FeatureSplitDemo,
  "benefits-04": FeaturePhotoDemo,
  "benefits-05": FeatureTableDemo,
  "steps-02": StepCardsDemo,
  "steps-03": StepTimelineDemo,
  "numbers-02": NumbersPanelDemo,
  "numbers-03": NumbersBesideDemo,
  "logos-02": LogoGridDemo,
  "logos-03": LogoMarqueeDemo,
  "plans-02": PlanPickerDemo,
  "plans-03": PlanRowsDemo,
  "prices-02": PriceCardsDemo,
  "prices-03": PriceTableDemo,
  "faq-03": FaqColumnsDemo,
  "faq-04": FaqCardsDemo,
  "contact-02": ContactCardsDemo,
  "contact-03": ContactPhotoDemo,
  "locations-02": LocationListDemo,
  "locations-03": LocationMapDemo,
  "team-02": TeamListDemo,
  "team-03": TeamPortraitsDemo,
  "reviews-02": ReviewSliderDemo,
  "reviews-03": ReviewColumnsDemo,
  "story-02": StoryWideDemo,
  "story-03": StoryPanelDemo,
  "gallery-02": GalleryCaptionsDemo,
  "gallery-03": GalleryStripDemo,
  "cta-02": CtaBarDemo,
  "cta-03": CtaSignupDemo,
  "footer-04": FooterContactsDemo,
  "footer-05": FooterLineDemo,

  // Services
  "services-01": ServicesMarquee,
  "services-02": ServicesGrid,

  // FAQ
  "faq-01": FaqAccordionDemo,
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
