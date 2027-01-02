import { ArrowRight, ArrowUpRight } from "lucide-react"
import { ShadcnLogo } from "@/components/site/shadcn-logo"
import { Link } from "@/i18n/navigation"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import s from "./home.module.css"
import { Studio } from "./studio"
import { studioSlides } from "./studio-slides"

export function Hero({ ru }: { ru: boolean }) {
  return (
    <section className={s.hero}>
      <div className={s.intro}>
        <Badge asChild size="lg" variant="outline" className={s.directory}>
          <a
            href="https://ui.shadcn.com/docs/directory?q=gooseui"
            target="_blank"
            rel="noreferrer"
          >
            <ShadcnLogo />
            {ru ? "В каталоге shadcn/ui" : "Listed on shadcn/ui"}
            <ArrowUpRight aria-hidden />
          </a>
        </Badge>
        <h1>
          {ru ? "Готовые " : "Ready-to-use "}
          <span>{ru ? "UI-компоненты " : "UI components "}</span>
          <span>{ru ? "и блоки" : "and blocks"}</span>
        </h1>
        <p>
          {ru
            ? "Попробуйте примеры в браузере и скопируйте код. Доступны три версии — HTML и CSS, React с Tailwind и React с CSS Modules."
            : "Try the examples in your browser and copy the code. Choose from plain HTML and CSS, React with Tailwind, or React with CSS Modules."}
        </p>
        <div className={s.actions}>
          <Button asChild size="lg">
            <Link href="/docs/components">
              {ru ? "Выбрать компонент" : "Browse components"}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/docs/installation">
              {ru ? "Установка" : "Installation"}
            </Link>
          </Button>
        </div>
      </div>
      <Studio ru={ru} slides={studioSlides(ru)} />
    </section>
  )
}
