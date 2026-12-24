import { Github, Linkedin, type LucideIcon, Mail, Twitter } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

// Computed at build time, avoids hydration mismatch
const CURRENT_YEAR = 2026

const socialLinks = [
  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
  { icon: Github, href: "https://github.com", label: "GitHub" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
  { icon: Mail, href: "mailto:hello@company.com", label: "Email" },
]

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
  { label: "Blog", href: "#blog" },
  { label: "Careers", href: "#careers" },
  { label: "Contact", href: "#contact" },
]

export type FooterLink = { label: string; href: string }
export type FooterSocial = FooterLink & { icon: LucideIcon }
export type FooterSimpleProps = {
  brand?: string
  homeHref?: string
  logo?: ReactNode
  description?: string
  links?: FooterLink[]
  /** Phone, e-mail or address as plain links */
  contacts?: FooterLink[]
  socials?: FooterSocial[]
  note?: ReactNode
  /** Links under the note, such as the privacy policy */
  legal?: FooterLink[]
  /** Accessible name of the navigation */
  navLabel?: string
}

export function FooterSimple({
  brand = "Brand",
  homeHref = "/",
  logo,
  description,
  links = navLinks,
  contacts = [],
  socials = socialLinks,
  note = `© ${CURRENT_YEAR} ${brand}, Inc. All rights reserved.`,
  legal = [],
  navLabel = "Footer",
}: FooterSimpleProps = {}) {
  return (
    <footer className="border-t bg-background">
      <div className="container px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="flex flex-col items-center text-center space-y-8">
          {/* Logo */}
          <Link href={homeHref} className="flex items-center gap-2">
            {logo ?? (
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg">
                {brand[0]}
              </div>
            )}
            <span className="font-bold text-2xl">{brand}</span>
          </Link>

          {description && (
            <p className="max-w-md text-muted-foreground">{description}</p>
          )}

          {/* Navigation */}
          <nav aria-label={navLabel}>
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block cursor-pointer py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {contacts.map((contact) => (
            <a
              key={contact.href}
              href={contact.href}
              className="cursor-pointer text-lg font-semibold hover:text-primary"
            >
              {contact.label}
            </a>
          ))}

          {/* Social Links */}
          {socials.length > 0 && (
            <div className="flex items-center gap-4">
              {socials.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <social.icon aria-hidden="true" className="h-5 w-5" />
                  <span className="sr-only">{social.label}</span>
                </Link>
              ))}
            </div>
          )}

          {/* Divider */}
          <div className="w-full max-w-xs h-px bg-border" />

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">{note}</p>
          {legal.length > 0 && (
            <div className="flex flex-wrap justify-center gap-x-6 text-sm text-muted-foreground">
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
