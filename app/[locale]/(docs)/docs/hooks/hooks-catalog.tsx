import { ArrowRight } from "lucide-react"
import { DocsLink } from "@/components/docs/docs-link"
import { ReviewStatusDot } from "@/components/docs/review-status-dot"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Badge } from "@/registry/gooseui/ui/badge"
import { type CatalogHook, hookGroups } from "./catalog-data"

const en = {
  new: "New",
  draft: "Draft",
  groups: {
    input: "Text and input",
    viewport: "Scrolling and viewport",
    browser: "Browser and events",
    other: "Other hooks",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    new: "Новое",
    draft: "Черновик",
    groups: {
      input: "Текст и ввод",
      viewport: "Прокрутка и экран",
      browser: "Браузер и события",
      other: "Другие хуки",
    },
  },
}

export function HooksCatalog({
  hooks,
  locale,
}: {
  hooks: CatalogHook[]
  locale: Locale
}) {
  const text = content[locale]

  return (
    <div className="@container space-y-8">
      {hookGroups.map((group) => {
        const entries = hooks.filter((hook) => hook.group === group)
        if (!entries.length) return null

        return (
          <section key={group} className="space-y-3">
            <h3 className="text-base font-semibold">{text.groups[group]}</h3>
            <div className="grid gap-3 @min-[29rem]:grid-cols-2">
              {entries.map((hook) => (
                <DocsLink
                  key={hook.href}
                  href={hook.href}
                  className="group flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-5 py-5 text-card-foreground transition-colors hover:border-foreground/30 hover:bg-muted/40 motion-reduce:transition-none"
                >
                  <h4 className="font-mono text-sm leading-5 font-semibold wrap-anywhere">
                    <code>{hook.name}</code>
                  </h4>
                  {hook.description && (
                    <p className="text-sm leading-snug text-muted-foreground">
                      {hook.description}
                    </p>
                  )}
                  <div className="mt-auto flex min-h-5 items-center justify-between gap-2 pt-1.5">
                    <span className="inline-flex items-center gap-2">
                      <ReviewStatusDot status={hook.reviewStatus} />
                      {hook.isDraft && (
                        <Badge size="sm" variant="draft">
                          {text.draft}
                        </Badge>
                      )}
                      {!hook.isDraft && hook.isNew && (
                        <Badge size="sm" variant="beta">
                          {text.new}
                        </Badge>
                      )}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                    />
                  </div>
                </DocsLink>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
