"use client"

import {
  BedDouble,
  Bell,
  Calendar,
  ChartNoAxesColumn,
  Clock,
  Coffee,
  FileText,
  Flame,
  Gift,
  Heart,
  House,
  Leaf,
  Lock,
  type LucideIcon,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  ShieldCheck,
  Truck,
  UsersRound,
  Wallet,
  Wrench,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { HeaderRenderer } from "@/components/blocks/header-renderer"
import type { HeaderId } from "@/lib/blocks/catalog"
import { type LinkTarget, linkHref } from "@/lib/blocks/contracts/link"
import type {
  ConsentContent,
  FooterContent,
  HeroContent,
  iconNames,
  SignupContent,
} from "@/lib/blocks/contracts/sections"
import {
  type Category,
  getVariant,
  type SectionContent,
} from "@/lib/builder/catalog"
import type { SiteDocument, SiteSection } from "@/lib/builder/document"
import { ContactCards } from "@/registry/gooseui/blocks/contacts/contact-cards"
import { ContactForm } from "@/registry/gooseui/blocks/contacts/contact-form"
import { ContactPhoto } from "@/registry/gooseui/blocks/contacts/contact-photo"
import { LocationList } from "@/registry/gooseui/blocks/contacts/location-list"
import { LocationMap } from "@/registry/gooseui/blocks/contacts/location-map"
import { Locations } from "@/registry/gooseui/blocks/contacts/locations"
import { FaqSplit } from "@/registry/gooseui/blocks/content/faq-split"
import { GalleryCaptions } from "@/registry/gooseui/blocks/content/gallery-captions"
import { GalleryStrip } from "@/registry/gooseui/blocks/content/gallery-strip"
import { KeyNumbers } from "@/registry/gooseui/blocks/content/key-numbers"
import { NumbersBeside } from "@/registry/gooseui/blocks/content/numbers-beside"
import { NumbersPanel } from "@/registry/gooseui/blocks/content/numbers-panel"
import { PhotoGallery } from "@/registry/gooseui/blocks/content/photo-gallery"
import { StepCards } from "@/registry/gooseui/blocks/content/step-cards"
import { StepTimeline } from "@/registry/gooseui/blocks/content/step-timeline"
import { Steps } from "@/registry/gooseui/blocks/content/steps"
import { Story } from "@/registry/gooseui/blocks/content/story"
import { StoryPanel } from "@/registry/gooseui/blocks/content/story-panel"
import { StoryWide } from "@/registry/gooseui/blocks/content/story-wide"
import { FAQAccordion } from "@/registry/gooseui/blocks/faq/faq-accordion"
import { FaqCards } from "@/registry/gooseui/blocks/faq/faq-cards"
import { FaqColumns } from "@/registry/gooseui/blocks/faq/faq-columns"
import { FeatureBento } from "@/registry/gooseui/blocks/features/feature-bento"
import { FeatureList } from "@/registry/gooseui/blocks/features/feature-list"
import { FeaturePhoto } from "@/registry/gooseui/blocks/features/feature-photo"
import { FeatureSplit } from "@/registry/gooseui/blocks/features/feature-split"
import { FeatureTable } from "@/registry/gooseui/blocks/features/feature-table"
import { FooterColumns } from "@/registry/gooseui/blocks/footers/footer-columns"
import { FooterContacts } from "@/registry/gooseui/blocks/footers/footer-contacts"
import { FooterLine } from "@/registry/gooseui/blocks/footers/footer-line"
import { FooterSimple } from "@/registry/gooseui/blocks/footers/footer-simple"
import { HeroCentered } from "@/registry/gooseui/blocks/hero/hero-centered"
import { HeroClassic } from "@/registry/gooseui/blocks/hero/hero-classic"
import { HeroCover } from "@/registry/gooseui/blocks/hero/hero-cover"
import { HeroSignup } from "@/registry/gooseui/blocks/hero/hero-signup"
import { HeroSplit } from "@/registry/gooseui/blocks/hero/hero-split"
import "@/registry/gooseui/blocks/hero/hero-split.css"
import { HeroWide } from "@/registry/gooseui/blocks/hero/hero-wide"
import { CallToAction } from "@/registry/gooseui/blocks/marketing/call-to-action"
import { CtaBar } from "@/registry/gooseui/blocks/marketing/cta-bar"
import { CtaSignup } from "@/registry/gooseui/blocks/marketing/cta-signup"
import { LogoGrid } from "@/registry/gooseui/blocks/marketing/logo-grid"
import { LogoMarquee } from "@/registry/gooseui/blocks/marketing/logo-marquee"
import { LogoRow } from "@/registry/gooseui/blocks/marketing/logo-row"
import { PlanPicker } from "@/registry/gooseui/blocks/prices/plan-picker"
import { PlanRows } from "@/registry/gooseui/blocks/prices/plan-rows"
import { Plans } from "@/registry/gooseui/blocks/prices/plans"
import { PriceCards } from "@/registry/gooseui/blocks/prices/price-cards"
import { PriceList } from "@/registry/gooseui/blocks/prices/price-list"
import { PriceTable } from "@/registry/gooseui/blocks/prices/price-table"
import { ReviewColumns } from "@/registry/gooseui/blocks/reviews/review-columns"
import { ReviewSlider } from "@/registry/gooseui/blocks/reviews/review-slider"
import { ReviewsGrid } from "@/registry/gooseui/blocks/reviews/reviews-grid"
import { TeamGrid } from "@/registry/gooseui/blocks/team/team-grid"
import { TeamList } from "@/registry/gooseui/blocks/team/team-list"
import { TeamPortraits } from "@/registry/gooseui/blocks/team/team-portraits"
import { Button } from "@/registry/gooseui/ui/button"
import { CompositionView } from "./composition-view"
import s from "./site.module.css"

const icons: Record<(typeof iconNames)[number], LucideIcon> = {
  home: House,
  people: UsersRound,
  bed: BedDouble,
  heat: Flame,
  area: Ruler,
  time: Clock,
  place: MapPin,
  document: FileText,
  phone: Phone,
  chat: MessageCircle,
  calendar: Calendar,
  money: Wallet,
  shield: ShieldCheck,
  tool: Wrench,
  truck: Truck,
  gift: Gift,
  heart: Heart,
  leaf: Leaf,
  chart: ChartNoAxesColumn,
  bell: Bell,
  lock: Lock,
  cup: Coffee,
}

// Contracts store a target, blocks take a ready address.
function toLink(action: { label: string; target: LinkTarget }) {
  return { label: action.label, href: linkHref(action.target) }
}
function consentText(consent?: ConsentContent) {
  return (
    consent && (
      <>
        {consent.text}
        {consent.link && (
          <>
            {" "}
            <a
              className="underline underline-offset-4"
              href={linkHref(consent.link.target)}
            >
              {consent.link.label}
            </a>
          </>
        )}
      </>
    )
  )
}
const russian = {
  prices: "Разделы прайса",
  form: {
    sending: "Отправляем…",
    sent: "Спасибо, заявка отправлена. Скоро ответим.",
    failed: "Заявка не отправилась. Попробуйте ещё раз или позвоните.",
    demo: "Это демо, заявка никуда не отправляется.",
    checked: "Поля заполнены верно. В демо отправка отключена.",
  },
  signup: {
    sending: "Отправляем…",
    sent: "Спасибо, напишем вам на почту.",
    failed: "Адрес не отправился. Попробуйте ещё раз.",
    demo: "Это демо, адрес никуда не отправляется.",
    checked: "Адрес заполнен верно. В демо отправка отключена.",
  },
  contacts: {
    phone: "Телефон",
    email: "Почта",
    telegram: "Telegram",
    whatsapp: "WhatsApp",
    address: "Адрес",
    time: "Часы работы",
  },
  map: {
    show: "Показать карту",
    source: "Карта загрузится с сайта {host}",
    map: "Карта",
  },
  reviews: {
    reviews: "Отзывы",
    previous: "Предыдущий отзыв",
    next: "Следующий отзыв",
  },
  footer: { links: "Разделы", contacts: "Контакты", legal: "Документы" },
  phoneField: {
    country: "Страна",
    search: "Найти страну",
    empty: "Страна не найдена",
    incomplete: "Введите номер целиком",
    required: "Введите номер телефона",
  },
  rating: "Оценка {value} из {max}",
  hours: {
    openUntil: "Открыто до {time}",
    opensAt: "Закрыто, откроется {day} в {time}",
    closed: "Закрыто",
    allDay: "Круглосуточно",
    route: "Маршрут",
    weekdays: ["пн", "вт", "ср", "чт", "пт", "сб", "вс"],
  },
  gallery: {
    photos: "Фото",
    open: "Открыть фото",
    previous: "Предыдущее фото",
    next: "Следующее фото",
    counter: "{index} из {count}",
  },
}

/**
 * Renders a document returned by parseProject. It has no editor controls and
 * never repairs content: an invalid document must be rejected before this.
 */
export function SiteRenderer({
  document,
  path,
}: {
  document: SiteDocument
  path: string
}) {
  const [topic, setTopic] = useState("")
  const root = useRef<HTMLDivElement>(null)
  // A link may carry a topic: a project, a doctor, a plan. When it leads
  // to a form, the form starts with this topic filled in.
  useEffect(() => {
    const element = root.current
    if (!element) return
    function pick(event: MouseEvent) {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "a[data-topic]",
      )
      if (!link?.dataset.topic || !link.hash) return
      const goal = window.document.getElementById(link.hash.slice(1))
      if (goal?.querySelector("form")) setTopic(link.dataset.topic)
    }
    element.addEventListener("click", pick)
    return () => element.removeEventListener("click", pick)
  }, [])
  const page = document.pages.find((item) => item.path === path)
  if (!page) return null
  const { locale, content } = document
  const { sections } = page
  const ru = locale === "ru"
  const category = (section?: SiteSection) =>
    section && getVariant(section.variant)?.category
  const read = <K extends Category>(section: SiteSection, _: K) =>
    content[section.contentId] as SectionContent[K]
  const top = sections.find((section) => category(section) === "header")
  const header = top && read(top, "header")
  if (!header) return null
  // A one-page site: the logo returns to the start instead of reloading.
  const homeHref = header.brand.href === path ? "#" + top.id : header.brand.href
  // A floating header lies on the first screen. Others stay above it.
  const overlay =
    top.variant === "header-14" &&
    ["hero-15", "hero-16"].includes(sections[1]?.variant)

  const signupProps = ({ consent, delivery, ...data }: SignupContent) => ({
    ...data,
    consent: consentText(consent),
    endpoint: delivery === "demo" ? undefined : delivery.endpoint,
    labels: ru ? russian.signup : undefined,
  })
  // The exporter narrows the literal layout branches below to the variants
  // used by a project. Every block, including the basic layout, is explicit.
  function hero(section: SiteSection, data: HeroContent) {
    const { action, facts, images = [], secondary } = data
    if (section.variant === "hero-17")
      return (
        <HeroSignup
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description ?? ""}
          image={images[0] ?? null}
          signup={data.signup && signupProps(data.signup)}
          facts={facts?.map((fact) => fact.text) ?? []}
        />
      )
    if (section.variant === "hero-18")
      return (
        <HeroWide
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description ?? ""}
          image={images[0] ?? null}
          action={action ? toLink(action) : null}
          secondary={secondary ? toLink(secondary) : null}
          facts={facts?.map((fact) => fact.text)}
        />
      )
    if (section.variant === "hero-16")
      return (
        <HeroCentered
          className={overlay ? "pt-16" : undefined}
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description ?? ""}
          image={images[0] ?? null}
          action={action ? toLink(action) : null}
          secondary={secondary ? toLink(secondary) : null}
          facts={facts?.map((fact) => fact.text)}
        />
      )
    if (section.variant === "hero-15")
      return (
        <HeroCover
          eyebrow={data.eyebrow}
          title={data.title}
          description={data.description ?? ""}
          image={images[0]}
          action={action ? toLink(action) : null}
          secondary={secondary ? toLink(secondary) : null}
          facts={facts?.map((fact) => fact.text)}
        />
      )
    if (section.variant === "hero-01")
      return (
        <HeroClassic
          label={data.eyebrow ?? ""}
          icon={null}
          title={data.title}
          description={data.description ?? ""}
          actions={
            action ? (
              <Button asChild size="lg">
                <a href={linkHref(action.target)}>{action.label}</a>
              </Button>
            ) : (
              false
            )
          }
          artwork={
            images[0] ? (
              <img
                className={s.artwork}
                src={images[0].src}
                alt={images[0].alt}
              />
            ) : (
              false
            )
          }
        />
      )
    if (section.variant === "hero-02")
      return (
        <HeroSplit
          content={{
            location: data.eyebrow ?? "",
            title: data.title,
            accent: "",
            description: data.description ?? "",
            photos: images,
            photosLabel: "Выбор фото",
            facts:
              facts?.map(({ icon, text }) => ({ icon: icons[icon], text })) ??
              [],
            action: action?.label ?? "",
            actionHref: action && linkHref(action.target),
          }}
        />
      )
    return null
  }
  function footer(section: SiteSection, data: FooterContent) {
    if (!header) return null
    const phone = data.phone ?? header.phone
    const links = (data.links ?? header.links).map((link) => ({
      label: link.label,
      href: linkHref(link.target),
    }))
    const shared = {
      brand: header.brand.name,
      homeHref,
      // Without a picture a site gets its own letter, not the logo of the examples
      logo: header.brand.logo ? (
        <img className={s.logo} src={header.brand.logo.src} alt="" />
      ) : (
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary font-bold text-primary-foreground"
        >
          {header.brand.name[0]}
        </span>
      ),
      note: data.note,
      legal: data.legal?.map(toLink) ?? [],
    }
    const contacts = phone ? [phone] : []
    const labels = ru ? russian.footer : undefined
    if (section.variant === "footer-04")
      return (
        <FooterContacts
          {...shared}
          description={data.description ?? ""}
          links={links}
          contacts={contacts}
          address={data.address ?? ""}
          hours={data.hours ?? ""}
          labels={labels}
        />
      )
    if (section.variant === "footer-05")
      return (
        <FooterLine
          {...shared}
          links={links}
          contacts={contacts}
          labels={labels}
        />
      )
    if (section.variant === "footer-02")
      return (
        <FooterColumns
          {...shared}
          socials={[]}
          description={data.description ?? ""}
          columns={[
            { title: ru ? "Разделы" : "Sections", links },
            ...(phone
              ? [{ title: ru ? "Контакты" : "Contacts", links: contacts }]
              : []),
          ]}
        />
      )
    if (section.variant === "footer-01")
      return (
        <FooterSimple
          {...shared}
          socials={[]}
          description={data.description}
          links={links}
          contacts={contacts}
          navLabel={ru ? "Разделы сайта" : "Site sections"}
        />
      )
    return null
  }

  function render(section: SiteSection) {
    switch (category(section)) {
      case "hero":
        return hero(section, read(section, "hero"))
      case "composition": {
        const doc = read(section, "composition")
        return (
          <>
            {doc.title && <h2>{doc.title}</h2>}
            <CompositionView doc={doc} locale={locale} />
          </>
        )
      }
      case "faq": {
        const data = read(section, "faq")
        const props = {
          ...data,
          title: data.title ?? "",
          action: data.action && toLink(data.action),
        }
        if (section.variant === "faq-02") return <FaqSplit {...props} />
        if (section.variant === "faq-03") return <FaqColumns {...props} />
        if (section.variant === "faq-04") return <FaqCards {...props} />
        if (section.variant === "faq-01")
          return (
            <>
              {data.title && <h2>{data.title}</h2>}
              <FAQAccordion items={data.items} className="mx-0 max-w-none" />
            </>
          )
        return null
      }
      case "prices":
        if (section.variant === "prices-02")
          return <PriceCards {...read(section, "prices")} />
        if (section.variant === "prices-03")
          return (
            <PriceTable
              {...read(section, "prices")}
              nameLabel={ru ? "Название" : undefined}
              priceLabel={ru ? "Цена" : undefined}
            />
          )
        if (section.variant === "prices-01")
          return (
            <PriceList
              {...read(section, "prices")}
              tabsLabel={ru ? russian.prices : undefined}
            />
          )
        return null
      case "plans": {
        const { items, ...data } = read(section, "plans")
        const list = items.map(({ action, ...plan }) => ({
          ...plan,
          action: action && toLink(action),
        }))
        if (section.variant === "plans-02")
          return <PlanPicker {...data} items={list} />
        if (section.variant === "plans-03")
          return <PlanRows {...data} items={list} />
        if (section.variant === "plans-01")
          return <Plans {...data} items={list} />
        return null
      }
      case "benefits": {
        const { items, image, ...data } = read(section, "benefits")
        const list = items.map(({ icon, ...item }) => ({
          ...item,
          icon: icon && icons[icon],
        }))
        if (section.variant === "benefits-02")
          return <FeatureBento {...data} items={list} />
        if (section.variant === "benefits-03")
          return <FeatureSplit {...data} items={list} />
        if (section.variant === "benefits-04")
          return <FeaturePhoto {...data} image={image} items={list} />
        if (section.variant === "benefits-05")
          return <FeatureTable {...data} items={list} />
        if (section.variant === "benefits-01")
          return <FeatureList {...data} items={list} />
        return null
      }
      case "steps": {
        const data = read(section, "steps")
        const action = data.action && toLink(data.action)
        if (section.variant === "steps-02")
          return <StepCards {...data} action={action} />
        if (section.variant === "steps-03")
          return <StepTimeline {...data} action={action} />
        if (section.variant === "steps-01")
          return <Steps {...data} action={action} />
        return null
      }
      case "numbers": {
        const data = read(section, "numbers")
        if (section.variant === "numbers-02") return <NumbersPanel {...data} />
        if (section.variant === "numbers-03")
          return (
            <NumbersBeside {...data} description={data.description ?? ""} />
          )
        if (section.variant === "numbers-01") return <KeyNumbers {...data} />
        return null
      }
      case "logos": {
        const data = read(section, "logos")
        const title = data.title ?? ""
        if (section.variant === "logos-02")
          return <LogoGrid {...data} title={title} />
        if (section.variant === "logos-03")
          return (
            <LogoMarquee
              {...data}
              title={title}
              pauseLabel={ru ? "Остановить строку" : undefined}
            />
          )
        if (section.variant === "logos-01")
          return <LogoRow {...data} title={title} />
        return null
      }
      case "team": {
        const { people, ...data } = read(section, "team")
        const list = people.map(({ action, ...person }) => ({
          ...person,
          action: action && toLink(action),
        }))
        if (section.variant === "team-02")
          return <TeamList {...data} people={list} />
        if (section.variant === "team-03")
          return <TeamPortraits {...data} people={list} />
        if (section.variant === "team-01")
          return <TeamGrid {...data} people={list} />
        return null
      }
      case "locations":
        if (section.variant === "locations-02")
          return (
            <LocationList
              {...read(section, "locations")}
              labels={ru ? russian.hours : undefined}
            />
          )
        if (section.variant === "locations-03") {
          const { places, ...data } = read(section, "locations")
          return (
            <LocationMap
              {...data}
              places={places.map((place) => ({
                ...place,
                mapEmbed: place.mapEmbed ?? "",
              }))}
              labels={ru ? { ...russian.hours, ...russian.map } : undefined}
            />
          )
        }
        if (section.variant === "locations-01")
          return (
            <Locations
              {...read(section, "locations")}
              labels={ru ? russian.hours : undefined}
            />
          )
        return null
      case "story": {
        const { reverse, ...data } = read(section, "story")
        const props = {
          ...data,
          points: data.points ?? [],
          image: data.image ?? null,
          action: data.action && toLink(data.action),
        }
        if (section.variant === "story-02") return <StoryWide {...props} />
        if (section.variant === "story-03")
          return <StoryPanel {...props} reverse={reverse} />
        if (section.variant === "story-01")
          return <Story {...props} reverse={reverse} />
        return null
      }
      case "gallery": {
        const data = read(section, "gallery")
        const props = {
          ...data,
          title: data.title ?? "",
          labels: ru ? russian.gallery : undefined,
        }
        if (section.variant === "gallery-02")
          return <GalleryCaptions {...props} />
        if (section.variant === "gallery-03") return <GalleryStrip {...props} />
        if (section.variant === "gallery-01") return <PhotoGallery {...props} />
        return null
      }
      case "cta": {
        const { signup, action, secondary, image, ...data } = read(
          section,
          "cta",
        )
        const description = data.description ?? ""
        if (section.variant === "cta-03")
          return (
            <CtaSignup
              {...data}
              description={description}
              signup={signup && signupProps(signup)}
            />
          )
        const props = {
          ...data,
          description,
          action: action && toLink(action),
          secondary: secondary && toLink(secondary),
        }
        if (section.variant === "cta-02") return <CtaBar {...props} />
        if (section.variant === "cta-01")
          return <CallToAction {...props} image={image} />
        return null
      }
      case "reviews": {
        const props = {
          ...read(section, "reviews"),
          ratingLabel: ru ? russian.rating : undefined,
        }
        if (section.variant === "reviews-02")
          return (
            <ReviewSlider
              {...props}
              labels={ru ? russian.reviews : undefined}
            />
          )
        if (section.variant === "reviews-03")
          return <ReviewColumns {...props} />
        if (section.variant === "reviews-01") return <ReviewsGrid {...props} />
        return null
      }
      case "contact": {
        const data = read(section, "contact")
        const { delivery, image } = data
        const intro = {
          title: data.title,
          description: data.description ?? "",
          details: data.details ?? [],
        }
        if (section.variant === "contact-02")
          return (
            <ContactCards
              {...intro}
              labels={ru ? russian.contacts : undefined}
            />
          )
        const props = {
          ...intro,
          fields: {
            name: data.name,
            phone: data.phone === false ? undefined : ru ? "Телефон" : "Phone",
            email: data.email,
            topic: data.topic,
            message: data.message,
          },
          submit: data.submit,
          consent: consentText(data.consent),
          endpoint:
            typeof delivery === "object" ? delivery.endpoint : undefined,
          topic,
          onTopicChange: setTopic,
          country: ru ? "RU" : "US",
          locale,
          labels: ru ? russian.form : undefined,
          phoneLabels: ru ? russian.phoneField : undefined,
        }
        if (section.variant === "contact-03")
          return <ContactPhoto {...props} image={image} />
        if (section.variant === "contact-01") return <ContactForm {...props} />
        return null
      }
    }
    return null
  }
  const bottom = sections.find((section) => category(section) === "footer")
  return (
    <div
      ref={root}
      id={top.id}
      className={s.site}
      data-theme={document.theme}
      lang={locale}
    >
      <HeaderRenderer
        variant={top.variant as HeaderId}
        content={header}
        locale={locale}
        homeHref={homeHref}
        overlay={overlay}
      />
      <main>
        {sections
          .filter((section) => section !== top && section !== bottom)
          .map((section) => (
            <div
              key={section.id}
              id={section.id}
              className={category(section) === "hero" ? undefined : s.section}
              data-tone={section.tone}
              data-compact={category(section) === "logos" || undefined}
            >
              {render(section)}
            </div>
          ))}
      </main>
      {bottom && (
        <div id={bottom.id} className={s.footer}>
          {footer(bottom, read(bottom, "footer"))}
        </div>
      )}
    </div>
  )
}
