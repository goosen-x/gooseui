"use client"

import * as React from "react"
import { LanguageSwitcher, type LanguageOption } from "./language-switcher"

const languages: LanguageOption[] = [
  { code: "en", label: "English", description: "United States", flag: "🇺🇸" },
  { code: "de", label: "Deutsch", description: "German", flag: "🇩🇪" },
  { code: "fr", label: "Français", description: "French", flag: "🇫🇷" },
  { code: "es", label: "Español", description: "Spanish", flag: "🇪🇸" },
  { code: "ja", label: "日本語", description: "Japanese", flag: "🇯🇵" },
  { code: "pt-BR", label: "Português", description: "Brazilian Portuguese", flag: "🇧🇷" },
]

const copy: Record<string, { nav: string[]; title: string; text: string; cta: string }> = {
  en: {
    nav: ["Product", "Pricing", "Docs"],
    title: "Ship your product to every market",
    text: "Translations, local currencies and right-to-left layouts from a single dashboard.",
    cta: "Start free trial",
  },
  de: {
    nav: ["Produkt", "Preise", "Doku"],
    title: "Bringen Sie Ihr Produkt in jeden Markt",
    text: "Übersetzungen, lokale Währungen und RTL-Layouts aus einem einzigen Dashboard.",
    cta: "Kostenlos testen",
  },
  fr: {
    nav: ["Produit", "Tarifs", "Docs"],
    title: "Lancez votre produit sur tous les marchés",
    text: "Traductions, devises locales et mises en page RTL depuis un seul tableau de bord.",
    cta: "Essai gratuit",
  },
  es: {
    nav: ["Producto", "Precios", "Docs"],
    title: "Lleva tu producto a todos los mercados",
    text: "Traducciones, monedas locales y diseños RTL desde un solo panel.",
    cta: "Prueba gratis",
  },
  ja: {
    nav: ["製品", "料金", "ドキュメント"],
    title: "あらゆる市場へ、あなたのプロダクトを",
    text: "翻訳、現地通貨、右から左のレイアウトをひとつのダッシュボードで。",
    cta: "無料で試す",
  },
  "pt-BR": {
    nav: ["Produto", "Preços", "Docs"],
    title: "Leve seu produto a todos os mercados",
    text: "Traduções, moedas locais e layouts RTL em um único painel.",
    cta: "Teste grátis",
  },
}

export default function LanguageSwitcherDemo() {
  const [lang, setLang] = React.useState("en")
  const t = copy[lang]

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div
        lang={lang}
        className="w-full max-w-3xl rounded-2xl border border-border bg-card text-card-foreground shadow-sm"
      >
        <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              G
            </span>
            <span className="font-semibold tracking-tight">Globex</span>
          </div>
          <nav aria-label="Main" className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
            {t.nav.map((item) => (
              <a
                key={item}
                href="#"
                onClick={(event) => event.preventDefault()}
                className="cursor-pointer rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item}
              </a>
            ))}
          </nav>
          <LanguageSwitcher
            languages={languages}
            value={lang}
            onValueChange={setLang}
            defaultOpen
            labels={{ language: "Language" }}
          />
        </header>

        <div className="px-5 pb-16 pt-12 sm:px-7 sm:pb-24 sm:pt-16">
          <h1 className="max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {t.title}
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">{t.text}</p>
          <button
            type="button"
            className="mt-8 h-10 cursor-pointer rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
          >
            {t.cta}
          </button>
        </div>
      </div>
    </div>
  )
}
