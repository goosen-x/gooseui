"use client"

import { ArrowUpRight, Check, CodepenIcon, Copy } from "lucide-react"
import { useLocale } from "next-intl"
import { useTheme } from "next-themes"
import { useRef, useSyncExternalStore } from "react"
import { useCopyToast } from "@/hooks/use-copy-toast"
import { useCopyToClipboard } from "@/registry/gooseui/hooks/use-copy-to-clipboard"
import { Tabs, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"
import { CodeBlock } from "./code-block"
import actions from "./html-actions.module.css"
import {
  codePenPayload,
  type HtmlSnippet,
  htmlBundle,
  type ModuleDraft,
} from "./html-snippet"
import { InstallCommand } from "./install-command"

/** Логотипы React и Tailwind — те же, что на лендинге (components/landing/hero.tsx); CSS — новый официальный логотип CSS (Simple Icons 15, CC0). */
function ReactIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4 text-[#087ea4] dark:text-[#58c4dc]"
    >
      <path d="M12.001 13.5001C11.1725 13.5001 10.501 12.8285 10.501 12.0001C10.501 11.1716 11.1725 10.5001 12.001 10.5001C12.8294 10.5001 13.501 11.1716 13.501 12.0001C13.501 12.8285 12.8294 13.5001 12.001 13.5001ZM11.4733 16.4945C11.6479 16.705 11.8239 16.908 12.001 17.103C12.178 16.908 12.3541 16.705 12.5286 16.4945C12.3538 16.4982 12.1779 16.5001 12.001 16.5001C11.824 16.5001 11.6481 16.4982 11.4733 16.4945ZM9.47837 16.3694C8.6762 16.2846 7.91035 16.1603 7.19268 16.0016C7.11832 16.3512 7.06134 16.6904 7.02243 17.0166C6.83358 18.6 7.09805 19.5617 7.50098 19.7943C7.9039 20.0269 8.86893 19.7751 10.1458 18.8199C10.4088 18.6231 10.6741 18.4042 10.9397 18.1649C10.4434 17.6228 9.95287 17.0217 9.47837 16.3694ZM16.8093 16.0016C16.0916 16.1603 15.3257 16.2846 14.5236 16.3694C14.0491 17.0217 13.5585 17.6228 13.0622 18.1649C13.3279 18.4042 13.5931 18.6231 13.8562 18.8199C15.133 19.7751 16.0981 20.0269 16.501 19.7943C16.9039 19.5617 17.1684 18.6 16.9795 17.0166C16.9406 16.6904 16.8836 16.3512 16.8093 16.0016ZM18.2598 15.6136C18.8364 18.2526 18.5328 20.3533 17.251 21.0933C15.9691 21.8334 13.9981 21.046 12.001 19.2271C10.0038 21.046 8.03282 21.8334 6.75098 21.0933C5.46913 20.3533 5.16555 18.2526 5.74217 15.6136C3.16842 14.7935 1.50098 13.4802 1.50098 12.0001C1.50098 10.5199 3.16842 9.20668 5.74217 8.38654C5.16555 5.74754 5.46913 3.64687 6.75098 2.9068C8.03282 2.16673 10.0038 2.95415 12.001 4.77302C13.9981 2.95415 15.9691 2.16673 17.251 2.9068C18.5328 3.64687 18.8364 5.74754 18.2598 8.38654C20.8335 9.20668 22.501 10.5199 22.501 12.0001C22.501 13.4802 20.8335 14.7935 18.2598 15.6136ZM10.9397 5.83521C10.6741 5.59597 10.4088 5.37703 10.1458 5.18024C8.86893 4.22499 7.9039 3.97321 7.50098 4.20584C7.09805 4.43847 6.83358 5.4001 7.02243 6.9835C7.06134 7.30969 7.11832 7.6489 7.19268 7.99857C7.91035 7.83985 8.6762 7.71556 9.47837 7.63078C9.95287 6.97848 10.4434 6.37737 10.9397 5.83521ZM14.5236 7.63078C15.3257 7.71556 16.0916 7.83985 16.8093 7.99857C16.8836 7.6489 16.9406 7.30969 16.9795 6.9835C17.1684 5.4001 16.9039 4.43847 16.501 4.20584C16.0981 3.97321 15.133 4.22499 13.8562 5.18024C13.5931 5.37703 13.3279 5.59597 13.0622 5.83521C13.5585 6.37737 14.0491 6.97848 14.5236 7.63078ZM12.5286 7.50565C12.3541 7.29515 12.178 7.09211 12.001 6.89711C11.8239 7.09211 11.6479 7.29515 11.4733 7.50565C11.6481 7.50194 11.824 7.50007 12.001 7.50007C12.1779 7.50007 12.3538 7.50194 12.5286 7.50565ZM8.37252 14.7042C8.28191 14.5547 8.19233 14.4033 8.10386 14.2501C8.01539 14.0968 7.92906 13.9435 7.84488 13.7903C7.74985 14.0467 7.66205 14.3007 7.58169 14.5515C7.83908 14.6074 8.10295 14.6583 8.37252 14.7042ZM10.3049 14.9377C10.8579 14.9788 11.4251 15.0001 12.001 15.0001C12.5769 15.0001 13.144 14.9788 13.697 14.9377C14.0091 14.4793 14.3111 13.9988 14.5991 13.5001C14.887 13.0013 15.1522 12.4995 15.393 12.0001C15.1522 11.5006 14.887 10.9988 14.5991 10.5001C14.3111 10.0013 14.0091 9.52081 13.697 9.06246C13.144 9.02133 12.5769 9.00007 12.001 9.00007C11.4251 9.00007 10.8579 9.02133 10.3049 9.06246C9.99283 9.52081 9.69086 10.0013 9.4029 10.5001C9.11494 10.9988 8.8498 11.5006 8.60892 12.0001C8.8498 12.4995 9.11494 13.0013 9.4029 13.5001C9.69086 13.9988 9.99283 14.4793 10.3049 14.9377ZM16.1571 10.2098C16.2521 9.9534 16.3399 9.6994 16.4203 9.44859C16.1629 9.39278 15.899 9.34182 15.6294 9.29591C15.72 9.44543 15.8096 9.59683 15.8981 9.75007C15.9866 9.9033 16.0729 10.0566 16.1571 10.2098ZM6.13143 9.83671C5.79142 9.94714 5.46917 10.0674 5.16723 10.1968C3.70154 10.825 3.00098 11.5348 3.00098 12.0001C3.00098 12.4653 3.70154 13.1752 5.16723 13.8033C5.46917 13.9327 5.79142 14.053 6.13143 14.1634C6.35281 13.4625 6.6281 12.7371 6.95576 12.0001C6.6281 11.263 6.35281 10.5376 6.13143 9.83671ZM7.58169 9.44859C7.66205 9.6994 7.74985 9.9534 7.84488 10.2098C7.92906 10.0566 8.01539 9.9033 8.10386 9.75007C8.19233 9.59683 8.28191 9.44543 8.37252 9.29591C8.10295 9.34182 7.83908 9.39278 7.58169 9.44859ZM17.8705 14.1634C18.2105 14.053 18.5328 13.9327 18.8347 13.8033C20.3004 13.1752 21.001 12.4653 21.001 12.0001C21.001 11.5348 20.3004 10.825 18.8347 10.1968C18.5328 10.0674 18.2105 9.94714 17.8705 9.83671C17.6491 10.5376 17.3739 11.263 17.0462 12.0001C17.3739 12.7371 17.6491 13.4625 17.8705 14.1634ZM16.4203 14.5515C16.3399 14.3007 16.2521 14.0467 16.1571 13.7903C16.0729 13.9435 15.9866 14.0968 15.8981 14.2501C15.8096 14.4033 15.72 14.5547 15.6294 14.7042C15.899 14.6583 16.1629 14.6074 16.4203 14.5515Z" />
    </svg>
  )
}
function CssIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4 text-[#663399] dark:text-[#a78bfa]"
    >
      <path d="M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63" />
    </svg>
  )
}
function HtmlIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4 text-[#e34f26] dark:text-[#f06a45]"
    >
      <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" />
    </svg>
  )
}
function TailwindIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 133 80"
      fill="currentColor"
      className="h-3 w-auto text-[#38bdf8]"
    >
      <path d="M66.5 0C48.7668 0 37.6832 8.86684 33.25 26.6C39.9 17.7332 47.6582 14.4082 56.525 16.625C61.5837 17.8895 65.1996 21.56 69.2021 25.6222C75.7222 32.2406 83.2679 39.9 99.75 39.9C117.483 39.9 128.567 31.0332 133 13.3C126.35 22.1668 118.592 25.4918 109.725 23.275C104.666 22.0105 101.05 18.34 97.0479 14.2778C90.5278 7.65945 82.9821 0 66.5 0ZM33.25 39.9C15.5168 39.9 4.43316 48.7668 0 66.5C6.65 57.6332 14.4082 54.3082 23.275 56.525C28.3337 57.7895 31.9496 61.46 35.9521 65.5222C42.4722 72.1405 50.0179 79.8 66.5 79.8C84.2332 79.8 95.3168 70.9332 99.75 53.2C93.1 62.0668 85.3418 65.3918 76.475 63.175C71.4163 61.9105 67.8004 58.24 63.7979 54.1778C57.2778 47.5594 49.7321 39.9 33.25 39.9Z" />
    </svg>
  )
}

const TEXT = {
  en: {
    noJs: "No script needed.",
    js: "JavaScript: once per page, after the markup.",
    clipboard: "HTML and CSS to clipboard",
    clipboardWithJs: "HTML, CSS and JS to clipboard",
    copyAll: "Copy everything",
    copiedAll: "Copied",
    codepen: "Open in CodePen",
    codepenHint: "Edit and run the example",
    html: 'Standalone HTML and CSS: no Tailwind, no framework, no build step. Tokens and the dark theme (class="dark" on <html>) are in the CSS.',
  },
  ru: {
    noJs: "Скрипт не нужен.",
    js: "JavaScript: один раз на страницу, после разметки.",
    clipboard: "HTML и CSS в буфер обмена",
    clipboardWithJs: "HTML, CSS и JS в буфер обмена",
    copyAll: "Скопировать всё",
    copiedAll: "Скопировано",
    codepen: "Открыть в CodePen",
    codepenHint: "Изменить и запустить пример",
    html: 'Самостоятельные HTML и CSS: без Tailwind, фреймворка и сборки. Токены и тёмная тема (class="dark" на <html>) уже в CSS.',
  },
}

type Framework = "react" | "html"
/** Стили React-версии. У HTML формат один: свой CSS. */
type Styles = "tailwind" | "css"
type Choice = { framework: Framework; styles: Styles }

// Выбор «Код» и «Стили» общий для «Установки» и «Использования» на странице и запоминается
// между страницами (localStorage). Хранилище вне React, чтобы два раздела видели одно значение.
// «Стили» относятся только к React: выбор HTML их не сбрасывает, и после возврата к React
// вернётся тот же вариант. На странице, где варианта нет, показывается доступный, а сохранённый
// выбор не меняется.
const KEY = "gooseui-code-choice"
const DEFAULT: Choice = { framework: "react", styles: "tailwind" }
let choice: Choice = DEFAULT
let loaded = false
const listeners = new Set<() => void>()
function load() {
  if (loaded || typeof window === "undefined") return
  loaded = true
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null")
    choice = {
      framework: saved?.framework === "html" ? "html" : "react",
      styles: saved?.styles === "css" ? "css" : "tailwind",
    }
  } catch {}
}
function setChoice(next: Partial<Choice>) {
  choice = { ...choice, ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(choice))
  } catch {}
  for (const l of listeners) l()
}
function useChoice() {
  return useSyncExternalStore(
    (l) => {
      load()
      listeners.add(l)
      l()
      return () => listeners.delete(l)
    },
    () => {
      load()
      return choice
    },
    () => DEFAULT,
  )
}

/** Что есть у компонента на этой странице и что из сохранённого выбора к нему применимо. */
function useFormat(hasHtml: boolean, hasModule: boolean) {
  const saved = useChoice()
  const framework: Framework = hasHtml ? saved.framework : "react"
  const styles: Styles =
    framework === "react" && hasModule ? saved.styles : "tailwind"
  return { framework, styles }
}

/**
 * Переключатели «Код» (React или HTML) и «Стили» React-версии (Tailwind или CSS Modules).
 * Раскладка выбрана пользователем 26.11: «Код» слева и «Стили» у правого края, подписи
 * мелким текстом над переключателями. Стоят в «Установке»: от выбора зависит команда,
 * а «Использование» ниже следует за ними. Переключатель показывается, только если выбирать
 * есть из чего: у HTML стили одни, у React без CSS-модуля только Tailwind.
 */
function ChoiceSwitches({
  hasHtml,
  hasModule,
}: {
  hasHtml: boolean
  hasModule: boolean
}) {
  const ru = useLocale() === "ru"
  const { framework, styles } = useFormat(hasHtml, hasModule)
  const small = "text-xs font-medium text-muted-foreground"
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
      {hasHtml && (
        <div className="space-y-1.5">
          <div className={small}>{ru ? "Код" : "Code"}</div>
          <Tabs
            value={framework}
            onValueChange={(v) => setChoice({ framework: v as Framework })}
          >
            <TabsList aria-label={ru ? "Код" : "Code"}>
              <TabsTrigger value="react" data-code-tab="react">
                <ReactIcon />
                React
              </TabsTrigger>
              <TabsTrigger value="html" data-code-tab="html">
                <HtmlIcon />
                HTML
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      )}
      {framework === "react" && hasModule && (
        <div className="space-y-1.5">
          <div className={`${small} sm:text-right`}>
            {ru ? "Стили" : "Styles"}
          </div>
          <Tabs
            value={styles}
            onValueChange={(v) => setChoice({ styles: v as Styles })}
          >
            <TabsList aria-label={ru ? "Стили" : "Styles"}>
              <TabsTrigger value="tailwind" data-code-tab="tailwind">
                <TailwindIcon />
                Tailwind
              </TabsTrigger>
              <TabsTrigger value="css" data-code-tab="css">
                <CssIcon />
                CSS Modules
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      )}
    </div>
  )
}

/**
 * «Открыть в CodePen»: штатная предзагрузка CodePen (POST на /pen/define), пен открывается
 * в новой вкладке несохранённым, аккаунт не нужен. Для HTML уходят самостоятельные HTML, CSS
 * и JS, без React и Tailwind. Тема пена та же, что у сайта в момент клика.
 */
function CodePenButton({
  slug,
  snippet,
  label,
  hint,
}: {
  slug: string
  snippet: HtmlSnippet | ModuleDraft
  label: string
  hint: string
}) {
  const data = useRef<HTMLInputElement>(null)
  const isHtml = "css" in snippet
  return (
    <form
      action="https://codepen.io/pen/define"
      method="POST"
      target="_blank"
      rel="noopener"
      onSubmit={() => {
        if (!data.current) return
        const dark = document.documentElement.classList.contains("dark")
        data.current.value = JSON.stringify(codePenPayload(slug, snippet, dark))
      }}
    >
      <input ref={data} type="hidden" name="data" />
      <button
        type="submit"
        title={isHtml ? undefined : hint}
        data-slot="codepen-button"
        className={
          isHtml
            ? actions.card
            : "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border bg-background px-3 text-sm font-medium shadow-xs outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        }
      >
        {isHtml ? (
          <>
            <span className={actions.icon}>
              <CodepenIcon aria-hidden="true" />
            </span>
            <span>
              {label}
              <small className={actions.hint}>{hint}</small>
            </span>
            <ArrowUpRight aria-hidden="true" className={actions.arrow} />
          </>
        ) : (
          <>
            <CodepenIcon aria-hidden="true" className="size-4" />
            {label}
          </>
        )}
      </button>
    </form>
  )
}

function HtmlActions({
  slug,
  snippet,
}: {
  slug: string
  snippet: HtmlSnippet
}) {
  const t = TEXT[useLocale() === "ru" ? "ru" : "en"]
  const copyToast = useCopyToast()
  const { onCopy, onCopyError } = copyToast()
  const { copy, copied } = useCopyToClipboard({ onCopy, onError: onCopyError })
  const Icon = copied ? Check : Copy
  return (
    <div className={actions.pair}>
      <button
        type="button"
        data-slot="copy-button"
        data-copied={copied ? "" : undefined}
        className={actions.card}
        onClick={() => copy(htmlBundle(slug, snippet))}
      >
        <span className={actions.icon}>
          <Icon aria-hidden="true" />
        </span>
        <span>
          <span aria-live="polite">{copied ? t.copiedAll : t.copyAll}</span>
          <small className={actions.hint}>
            {snippet.js ? t.clipboardWithJs : t.clipboard}
          </small>
        </span>
      </button>
      <CodePenButton
        slug={slug}
        snippet={snippet}
        label={t.codepen}
        hint={t.codepenHint}
      />
    </div>
  )
}

/**
 * «Установка»: переключатели и команда под выбранный вариант. Без HTML-версии и CSS-модуля —
 * обычная команда. Сниппет приходит от серверной обёртки (usage-code.tsx), в браузер уходит
 * только сниппет этой страницы.
 */
export function CodeInstallView({
  slug,
  snippet,
  draft,
}: {
  draft?: ModuleDraft
  slug: string
  snippet?: HtmlSnippet
}) {
  const hasHtml = Boolean(snippet)
  const hasModule = Boolean(draft || snippet?.module)
  const { framework, styles } = useFormat(hasHtml, hasModule)
  if (!hasHtml && !hasModule)
    return <InstallCommand packageName={`@gooseui/${slug}`} />
  let pane: React.ReactNode
  if (framework === "html" && snippet)
    pane = <HtmlActions slug={slug} snippet={snippet} />
  else if (styles === "css" && draft)
    pane = <ModuleInstall slug={slug} draft={draft} />
  else if (styles === "css")
    pane = <InstallCommand packageName={`@gooseui/${slug}-css`} />
  else pane = <InstallCommand packageName={`@gooseui/${slug}`} />
  return (
    <div>
      <ChoiceSwitches hasHtml={hasHtml} hasModule={hasModule} />
      {pane}
    </div>
  )
}

/**
 * «Использование» под выбор из «Установки».
 * HTML берётся из html-snippets.generated.ts (pnpm html:build); если его нет, только React.
 */
export function UsageCodeView({
  slug,
  react,
  snippet,
  draft,
}: {
  draft?: ModuleDraft
  slug: string
  react: string
  snippet?: HtmlSnippet
}) {
  const t = TEXT[useLocale() === "ru" ? "ru" : "en"]
  const { framework, styles } = useFormat(
    Boolean(snippet),
    Boolean(draft || snippet?.module),
  )
  const caption = "text-sm text-muted-foreground"

  if (framework === "html" && snippet)
    return (
      <div className="space-y-3" data-usage-format="html">
        <p className={caption}>{t.html}</p>
        <CodeBlock language="html" title="HTML">
          {snippet.html}
        </CodeBlock>
        <CodeBlock language="css" title="CSS">
          {snippet.css}
        </CodeBlock>
        {snippet.js ? (
          <>
            <p className={caption}>{t.js}</p>
            <CodeBlock language="js" title="JavaScript">
              {snippet.js}
            </CodeBlock>
          </>
        ) : (
          <p className={caption}>{t.noJs}</p>
        )}
      </div>
    )
  if (styles === "css" && draft)
    return (
      <div className="space-y-3">
        <CodeBlock>{draft.example}</CodeBlock>
        {draft.files.map((file) => (
          <details key={file.target} className="min-w-0">
            <summary className="cursor-pointer wrap-anywhere font-mono text-sm">
              {file.target}
            </summary>
            <CodeBlock className="mt-2">{file.content}</CodeBlock>
          </details>
        ))}
      </div>
    )
  if (styles === "css" && snippet?.module)
    return (
      <div className="space-y-3">
        <CodeBlock>
          {react.replaceAll(
            `@/components/ui/${slug}"`,
            `@/components/ui/${slug}/${slug}"`,
          )}
        </CodeBlock>
        <CodeBlock title={`components/ui/${slug}/${slug}.tsx`}>
          {snippet.module.tsx}
        </CodeBlock>
        <CodeBlock
          language="css"
          title={`components/ui/${slug}/${slug}.module.css`}
        >
          {snippet.module.css}
        </CodeBlock>
      </div>
    )
  return <CodeBlock>{react}</CodeBlock>
}

/**
 * Установка, превью и CodePen для React + CSS Modules. Опубликованный модуль берёт файлы
 * из /r и ставится как @gooseui/<slug>-css; черновой (только pnpm dev) — из /r-drafts,
 * с пометкой «Черновик» и установкой по URL r-drafts (её подставляет InstallCommand).
 */
function ModuleInstall({ slug, draft }: { slug: string; draft: ModuleDraft }) {
  const ru = useLocale() === "ru"
  const { resolvedTheme } = useTheme()
  const t = TEXT[ru ? "ru" : "en"]
  const dir = draft.published ? "r" : "r-drafts"
  return (
    <div
      className="space-y-3"
      data-css-module={slug}
      data-module-draft={draft.published ? undefined : slug}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-muted-foreground">
          {draft.published
            ? "CSS Modules"
            : `CSS Modules · ${ru ? "Черновик" : "Draft"}`}
        </span>
        <CodePenButton
          slug={slug}
          snippet={draft}
          label={t.codepen}
          hint={
            ru ? "React и CSS без Tailwind" : "React and CSS without Tailwind"
          }
        />
      </div>
      <InstallCommand packageName={`@gooseui/${slug}-css`} />
      <iframe
        title={`${slug} · CSS Modules`}
        className="w-full rounded-lg border"
        style={{
          height: draft.height
            ? `${draft.height}rem`
            : slug === "weekly-hours"
              ? "34rem"
              : ["date-picker", "message-scroller"].includes(slug)
                ? "26rem"
                : "17rem",
        }}
        src={`/${dir}/${slug}-css.preview.html${resolvedTheme === "dark" ? "?dark" : ""}`}
      />
    </div>
  )
}
