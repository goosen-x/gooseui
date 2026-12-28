import type { SiteDocument } from "../document"

export function localBusiness(locale: SiteDocument["locale"]): SiteDocument {
  const ru = locale === "ru"
  const services = ru ? "Услуги" : "Services"
  const brand = ru ? "Демо-клиника" : "Demo clinic"
  const titles = ru
    ? ["Осмотр", "Профилактика", "Лечение"]
    : ["Examination", "Prevention", "Treatment"]
  const target = { sectionId: "services" }
  return {
    schemaVersion: 1,
    locale,
    theme: "ocean",
    pages: [
      {
        path: "/",
        title: brand,
        sections: [
          { id: "top", variant: "header-16", contentId: "top", version: 1 },
          { id: "start", variant: "hero-02", contentId: "start", version: 1 },
          {
            id: "services",
            variant: "benefits-01",
            contentId: "services",
            version: 1,
          },
          {
            id: "bottom",
            variant: "footer-01",
            contentId: "bottom",
            version: 1,
          },
        ],
      },
    ],
    content: {
      top: {
        brand: { name: brand, href: "/" },
        links: [{ id: "care", label: services, target }],
      },
      start: {
        title: ru ? "Стоматология для всей семьи" : "Family dentistry",
        action: { label: services, target },
      },
      services: {
        title: services,
        items: titles.map((title, i) => ({ id: "service-" + i, title })),
      },
      bottom: { note: brand },
    },
  }
}
