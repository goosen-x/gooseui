"use client"

import { Github, Linkedin, type LucideIcon, Twitter } from "lucide-react"
import Link from "next/link"
import { type ReactNode, useId } from "react"
import {
  SignupForm,
  type SignupFormProps,
} from "@/registry/gooseui/blocks/contacts/signup-form"

// Computed at build time, avoids hydration mismatch
const CURRENT_YEAR = 2026

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Blog", href: "#blog" },
  { label: "Contact", href: "#contact" },
]
const socialLinks = [
  { icon: Twitter, href: "https://twitter.com", label: "Twitter" },
  { icon: Github, href: "https://github.com", label: "GitHub" },
  { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
]
const legalLinks = [
  { label: "Privacy", href: "#privacy" },
  { label: "Terms", href: "#terms" },
]

type FooterLink = { label: string; href: string }
export type FooterNewsletterProps = {
  brand?: string
  title?: ReactNode
  description?: ReactNode
  /** Label, button, consent and the address that receives the e-mail */
  signup?: SignupFormProps
  links?: FooterLink[]
  socials?: (FooterLink & { icon: LucideIcon })[]
  note?: ReactNode
  legal?: FooterLink[]
  /** Accessible name of the navigation */
  navLabel?: string
}

export function FooterNewsletter({
  brand = "Brand",
  title = "Stay up to date",
  description = "Get notified about new features, updates, and tips. No spam, unsubscribe at any time.",
  signup,
  links = navLinks,
  socials = socialLinks,
  note = `© ${CURRENT_YEAR} ${brand}, Inc. All rights reserved.`,
  legal = legalLinks,
  navLabel = "Footer",
}: FooterNewsletterProps = {}) {
  const id = useId()
  return (
    <footer className="border-t bg-muted/30">
      <div className="container px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby={id} className="space-y-4">
            <h2 id={id} className="text-2xl font-bold tracking-tight">
              {title}
            </h2>
            <p className="max-w-md text-muted-foreground">{description}</p>
            <SignupForm {...signup} className="max-w-md" />
          </section>

          <div className="flex flex-col items-start gap-6 lg:items-end">
            <nav aria-label={navLabel}>
              <ul className="flex flex-wrap gap-x-6 gap-y-1">
                {links.map((link) => (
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
            {socials.length > 0 && (
              <div className="flex items-center gap-4">
                {socials.map((social) => (
                  <Link
                    key={social.label}
                    href={social.href}
                    className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <social.icon aria-hidden="true" className="size-5" />
                    <span className="sr-only">{social.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 md:flex-row">
          <div className="flex items-center gap-2">
            <div
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded bg-primary text-xs font-bold text-primary-foreground"
            >
              {brand[0]}
            </div>
            <span className="font-semibold">{brand}</span>
          </div>
          <p className="text-center text-sm text-muted-foreground">{note}</p>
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
