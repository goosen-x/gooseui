import { useLocale } from "next-intl"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { BLOCKS_ENABLED } from "@/lib/config/features"
import { pagesTitle } from "@/lib/config/local-pages"
import { siteConfig } from "@/lib/config/navigation"
import { CurrentYear } from "./current-year"

const en = {
  product: "Product",
  resources: "Resources",
  community: "Community",
  findUs: "Find us on",
  components: "Components",
  effects: "Effects",
  blocks: "Blocks",
  documentation: "Documentation",
  installation: "Installation",
  contact: "Contact",
  description:
    "Open source component library for building modern web applications with React.",
  license: "Open Source.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    product: "Продукт",
    resources: "Ресурсы",
    community: "Сообщество",
    findUs: "Нас можно найти",
    components: "Компоненты",
    effects: "Эффекты",
    blocks: "Блоки",
    documentation: "Документация",
    installation: "Установка",
    contact: "Контакты",
    description:
      "Библиотека компонентов с открытым кодом для современных веб-приложений на React.",
    license: "Открытый код.",
  },
}

/** Знак shadcn/ui (Simple Icons, CC0); цвет текста, чтобы работал в обеих темах. */
function ShadcnLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="size-4 text-foreground"
    >
      <path d="M22.219 11.784 11.784 22.219c-.407.407-.407 1.068 0 1.476.407.407 1.068.407 1.476 0L23.695 13.26c.407-.408.407-1.069 0-1.476-.408-.407-1.069-.407-1.476 0ZM20.132.305.305 20.132c-.407.407-.407 1.068 0 1.476.408.407 1.069.407 1.476 0L21.608 1.781c.407-.407.407-1.068 0-1.476-.408-.407-1.069-.407-1.476 0Z" />
    </svg>
  )
}

export function SiteFooter({ pagesEnabled }: { pagesEnabled: boolean }) {
  const locale = useLocale() as Locale
  const t = content[locale]
  const footerLinks = {
    product: [
      { title: t.components, href: "/docs/components/button" },
      { title: t.effects, href: "/docs/effects/border-beam" },
      ...(BLOCKS_ENABLED ? [{ title: t.blocks, href: "/docs/blocks" }] : []),
      ...(pagesEnabled
        ? [{ title: pagesTitle[locale], href: "/docs/pages" }]
        : []),
    ],
    resources: [
      { title: t.documentation, href: "/docs" },
      { title: t.installation, href: "/docs/installation" },
      { title: "CLI", href: "/docs/cli" },
    ],
    community: [
      { title: "GitHub", href: siteConfig.links.github },
      { title: t.contact, href: `mailto:${siteConfig.email}` },
    ],
    // Каталоги, где опубликован GooseUI (названия не переводятся)
    directories: [
      {
        title: "shadcn directory",
        href: "https://ui.shadcn.com/docs/directory?q=gooseui",
        icon: <ShadcnLogo />,
      },
      {
        title: "21st.dev",
        href: "https://21st.dev/@gooseui/library/gooseui",
        icon: (
          <img
            src="/logos/directories/21st.png"
            alt=""
            className="size-4 rounded-[3px]"
          />
        ),
      },
      {
        title: "Shoogle",
        href: "https://shoogle.dev/directory/gooseui",
        icon: (
          <img
            src="/logos/directories/shoogle.png"
            alt=""
            className="size-4 rounded-[3px]"
          />
        ),
      },
    ],
  }

  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto max-w-screen-2xl px-4 md:px-8 py-12 md:py-16">
        <div className="flex flex-col lg:flex-row lg:justify-between gap-8">
          {/* Logo & Description */}
          <div className="max-w-sm">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl"
            >
              <img
                src="/favicon/favicon.svg"
                alt=""
                className="size-6 dark:invert"
              />
              {siteConfig.name}
            </Link>
            <p className="mt-4 text-sm text-muted-foreground">
              {t.description}
            </p>
          </div>

          {/* Link columns - grouped together on the right */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 md:gap-12 xl:gap-16">
            {/* Product */}
            <div>
              <p className="font-semibold mb-4">{t.product}</p>
              <ul className="space-y-3">
                {footerLinks.product.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <p className="font-semibold mb-4">{t.resources}</p>
              <ul className="space-y-3">
                {footerLinks.resources.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community */}
            <div>
              <p className="font-semibold mb-4">{t.community}</p>
              <ul className="space-y-3">
                {footerLinks.community.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Find us on */}
            <div>
              <p className="font-semibold mb-4">{t.findUs}</p>
              <ul className="space-y-3">
                {footerLinks.directories.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.icon}
                      {link.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; <CurrentYear /> {`${siteConfig.name}. ${t.license}`}
            </p>
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {siteConfig.email}
            </a>
          </div>
          {/* Social Icons */}
          <div className="flex items-center gap-4">
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </svg>
            </a>
            <a
              href={siteConfig.links.twitter}
              target="_blank"
              rel="noreferrer"
              aria-label="X (Twitter)"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href={siteConfig.links.telegram}
              target="_blank"
              rel="noreferrer"
              aria-label="Telegram"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
