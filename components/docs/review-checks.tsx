import { CircleAlert, CircleCheck, Info, RefreshCw } from "lucide-react"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"

export type ReviewChecks = {
  results: Record<
    string,
    { problems: string[]; js: number | null; jsOwn?: number | null }
  >
  manifests: Record<
    string,
    {
      verdict?: string
      jsBefore?: number | null
      jsAfter?: number | null
      breaking?: string[]
      how?: { en?: string; ru?: string }
    }
  >
  builds: { name: string; status: "current" | "stale" | "unavailable" }[]
}

const size = (bytes: number) =>
  bytes === 0 ? "0 Б" : `${(bytes / 1024).toFixed(1).replace(".", ",")} КБ`
const buildLabels = {
  current: "Совпадает",
  stale: "Есть изменения",
  unavailable: "Нет данных",
}

export function ReviewDetails({
  slug,
  data,
  refresh,
  refreshing,
}: {
  slug: string
  data: ReviewChecks
  refresh: () => void
  refreshing: boolean
}) {
  const { builds } = data
  const result = data.results[slug]
  const manifest = data.manifests[slug]
  const js = manifest?.jsAfter ?? result?.js
  const how = manifest?.how?.ru || manifest?.how?.en
  const stale = builds.some((build) => build.status !== "current")
  const problems = result?.problems.length ?? 0
  const issue = stale || problems > 0
  const Icon = issue
    ? CircleAlert
    : result || builds.length
      ? CircleCheck
      : Info
  const summary = problems
    ? `Замечания · ${problems}`
    : stale
      ? "Проверьте сборку"
      : result
        ? "Проверки пройдены"
        : builds.length
          ? "Сборка актуальна"
          : "Нет отчёта о проверке"
  const noScript = js === 0 || (js == null && manifest?.verdict === "css-only")

  return (
    <div className="mt-3 rounded-lg bg-muted/60">
      <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium">
        <Icon
          aria-hidden
          className={
            issue
              ? "text-amber-700 dark:text-amber-400"
              : result || builds.length
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-muted-foreground"
          }
        />
        <span className="flex-1">{summary}</span>
        {noScript ? (
          <Badge
            variant="outline"
            title="Работает без JavaScript"
            className="gap-1.5 rounded-lg border-transparent bg-neutral-900 py-0.5 pr-0.5 pl-2.5 text-sm font-semibold text-white dark:border-neutral-600"
          >
            Без <span className="sr-only">JS</span>
            <span
              aria-hidden
              className="size-6 rounded-[0.25rem] bg-[url('/logos/javascript.svg')] bg-cover"
            />
          </Badge>
        ) : js != null ? (
          <span className="text-muted-foreground">JS {size(js)}</span>
        ) : null}
      </div>
      <div className="space-y-2 border-t px-3 py-2.5 text-xs leading-relaxed [overflow-wrap:anywhere]">
        {builds.length > 0 && (
          <div className="space-y-1">
            <strong>Исходники и файлы сборки</strong>
            {builds.map((build) => (
              <div
                key={build.name}
                className="flex flex-wrap justify-between gap-x-1"
              >
                <code>{build.name}</code>
                <span>{buildLabels[build.status]}</span>
              </div>
            ))}
            {stale && (
              <p>
                Проверьте исходники и пересоберите черновики командой{" "}
                <code>pnpm registry:build:drafts</code>.
              </p>
            )}
          </div>
        )}
        {result ? (
          problems ? (
            <ul className="list-disc space-y-1 pl-4 text-destructive">
              {result.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          ) : (
            <p>Автопроверка прошла без замечаний.</p>
          )
        ) : (
          <p className="text-muted-foreground">
            Результатов автопроверки в браузере пока нет.
          </p>
        )}
        {how && <p>{how}</p>}
        {manifest?.jsBefore != null && js != null && (
          <p>
            Размер JS изменился с {size(manifest.jsBefore)} до {size(js)}.
          </p>
        )}
        {manifest?.jsAfter == null &&
          result?.js != null &&
          result.jsOwn != null &&
          result.js - result.jsOwn > 512 && (
            <p>
              Собственный код занимает {size(result.jsOwn)} из {size(result.js)}
              .
            </p>
          )}
        {!!manifest?.breaking?.length && (
          <div>
            <strong>Изменения API</strong>
            <ul className="list-disc pl-4">
              {manifest.breaking.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={refreshing}
          onClick={refresh}
          className="w-full text-xs"
        >
          <RefreshCw
            aria-hidden
            className={refreshing ? "motion-safe:animate-spin" : ""}
          />
          {refreshing ? "Обновляем…" : "Обновить данные"}
        </Button>
      </div>
    </div>
  )
}
