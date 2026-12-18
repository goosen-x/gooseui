import { HTML_SNIPPETS } from "./html-snippets.generated"
import { CodeInstallView, UsageCodeView } from "./usage-code.client"

/*
 * Серверная обёртка: все HTML-сниппеты (сотни КБ) читаются здесь, на сервере, а клиентскому
 * компоненту уходит только сниппет этой страницы. Импортировать HTML_SNIPPETS из клиентского
 * кода нельзя: тогда весь файл попадёт в бандл каждой страницы документации.
 */

/** «Установка» с переключателями React / HTML и Tailwind / CSS. */
export function CodeInstall({ slug }: { slug: string }) {
  return <CodeInstallView slug={slug} snippet={HTML_SNIPPETS[slug]} />
}

/** «Использование»: React-пример или HTML-версия под выбор из «Установки». */
export function UsageCode({ slug, react }: { slug: string; react: string }) {
  return (
    <UsageCodeView slug={slug} react={react} snippet={HTML_SNIPPETS[slug]} />
  )
}
