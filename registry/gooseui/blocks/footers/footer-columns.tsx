import type { LucideIcon } from "lucide-react"
import Link from "next/link"
import { type ReactNode, useId } from "react"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"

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

// Simple Icons marks, inlined so the block can be copied on its own.
const socialLinks = [
  {
    label: "X",
    href: "https://x.com",
    path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
  {
    label: "GitHub",
    href: "https://github.com",
    path: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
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
  brand = "Arkelmo",
  homeHref = "/",
  logo,
  description = "Building the future of web development with beautiful, accessible components.",
  columns = Object.values(footerLinks),
  socials: customSocials,
  note = `© ${CURRENT_YEAR} ${brand}, Inc. All rights reserved.`,
  legal = legalLinks,
}: FooterColumnsProps = {}) {
  const id = useId()
  const socials = customSocials ?? socialLinks
  return (
    <footer className="border-t bg-background">
      <div className="container px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href={homeHref} className="flex items-center space-x-2">
              {logo ?? <DemoLogo />}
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
                    className="grid size-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground motion-reduce:transition-none"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {"icon" in social ? (
                      <social.icon aria-hidden="true" className="size-5" />
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="size-5"
                      >
                        <path d={social.path} />
                      </svg>
                    )}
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
