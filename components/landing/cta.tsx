import { ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Button } from "@/registry/gooseui/ui/button"
import s from "./home.module.css"

export function CTA({ ru }: { ru: boolean }) {
  return (
    <section className={s.end}>
      <h2>{ru ? "С чего начнём?" : "Where will you start?"}</h2>
      <div className={s.actions}>
        <Button asChild size="lg">
          <Link href="/docs/components">
            {ru ? "Выбрать компонент" : "Browse components"}
            <ArrowRight aria-hidden />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/docs/blocks">
            {ru ? "Посмотреть блоки" : "Explore blocks"}
          </Link>
        </Button>
      </div>
    </section>
  )
}
