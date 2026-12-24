import { Github, Linkedin, type LucideIcon, Twitter } from "lucide-react"
import Link from "next/link"
import { type ReactNode, useId } from "react"

// Computed at build time, avoids hydration mismatch
const CURRENT_YEAR = 2026

const footerLinks = {
  product: {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "Integrations", href: "#integrations" },
      { label: "Changelog", href: "#changelog" },
    ],
  },
  company: {
    title: "Company",
    links: [
      { label: "About", href: "#about" },
      { label: "Blog", href: "#blog" },
      { label: "Careers", href: "#careers" },
      { label: "Press", href: "#press" },
    ],
  },
  resources: {
    title: "Resources",
    links: [
      { label: "Documentation", href: "#docs" },
      { label: "Help Center", href: "#help" },
      { label: "Community", href: "#community" },
      { label: "Guides", href: "#guides" },
    ],
  },
  legal: {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#privacy" },
      { label: "Terms", href: "#terms" },
      { label: "Cookie Policy", href: "#cookies" },
      { label: "Licenses", href: "#licenses" },
    ],
  },
}

const socialLinks = [
  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
  { icon: Github, href: "https://github.com", label: "GitHub" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
]

type FooterLink = { label: string; href: string }
export type FooterColumnsProps = {
  brand?: string
  homeHref?: string
  logo?: ReactNode
  description?: string
  columns?: { title: string; links: FooterLink[] }[]
  socials?: (FooterLink & { icon: LucideIcon })[]
  note?: ReactNode
  /** Links next to the note */
  legal?: FooterLink[]
}

const legalLinks = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
]

export function FooterColumns({
  brand = "Brand",
  homeHref = "/",
  logo,
  description = "Building the future of web development with beautiful, accessible components.",
  columns = Object.values(footerLinks),
  socials = socialLinks,
  note = `© ${CURRENT_YEAR} ${brand}, Inc. All rights reserved.`,
  legal = legalLinks,
}: FooterColumnsProps = {}) {
  const id = useId()
  return (
    <footer className="border-t bg-background">
      <div className="container px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href={homeHref} className="flex items-center space-x-2">
              {logo ?? (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                  {brand[0]}
                </div>
              )}
              <span className="font-bold text-xl">{brand}</span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              {description}
            </p>
            {socials.length > 0 && (
              <div className="-ms-2 mt-4 flex items-center gap-1">
                {socials.map((social) => (
                  <Link
                    key={social.label}
                    href={social.href}
                    className="grid size-9 cursor-pointer place-items-center text-muted-foreground transition-colors hover:text-foreground"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <social.icon aria-hidden="true" className="h-5 w-5" />
                    <span className="sr-only">{social.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Link Columns */}
          {columns.map((section, index) => (
            <nav key={section.title} aria-labelledby={`${id}${index}`}>
              <p id={`${id}${index}`} className="text-sm font-semibold">
                {section.title}
              </p>
              <ul className="mt-3 space-y-1">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block cursor-pointer py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">{note}</p>
          {legal.length > 0 && (
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-block cursor-pointer py-1 hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}
