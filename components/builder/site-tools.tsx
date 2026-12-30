"use client"

import {
  Building2,
  ChevronRight,
  LayoutTemplate,
  ListChecks,
} from "lucide-react"
import { useMemo, useState } from "react"
import type { Company } from "@/lib/builder/company"
import type { CoreChange } from "@/lib/builder/core"
import type { SiteDocument } from "@/lib/builder/document"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/gooseui/ui/dialog"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Form } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"
import { core, kind, layoutName, reasonText, sectionName } from "./model"

type Props = {
  doc: SiteDocument
  ru: boolean
  width: number
  suggestions: ReturnType<typeof core.recommend>
  select: (id: string) => void
  commit: (action: CoreChange) => boolean
}
const labels = {
  name: ["Название компании", "Company name"],
  phone: ["Телефон компании", "Company phone"],
  email: ["Почта компании", "Company email"],
  address: ["Адрес компании", "Company address"],
}
const messages: Record<string, [string, string]> = {
  placeholder: [
    "Замените пример своими данными",
    "Replace the example with real data",
  ],
  missing_contact_link: ["Проверьте ссылку контакта", "Check the contact link"],
  missing_title: ["Укажите заголовок страницы", "Add a page title"],
  missing_hero: ["Добавьте первый экран", "Add a hero section"],
  missing_section: [
    "Нет секции по этой ссылке",
    "Section link has no destination",
  ],
  demo_form: ["Подключите обработчик формы", "Connect the form endpoint"],
  phone_mismatch: [
    "Номер на экране отличается от номера для звонка",
    "Displayed number differs from the call link",
  ],
  email_mismatch: [
    "Почта отличается от адреса в ссылке",
    "Email and link do not match",
  ],
  unused_content: [
    "Удалите неиспользуемые данные из JSON",
    "Remove unused data from the JSON",
  ],
  missing_asset: [
    "Добавьте файл в public после экспорта",
    "Provide this file in public after export",
  ],
  unresolved_page: [
    "Проверьте адрес вне этой страницы",
    "Check the destination outside this page",
  ],
  empty_action: ["Ссылка открывает ту же страницу", "Link reopens this page"],
}
const dialogStyle = "max-h-[90dvh] overflow-y-auto text-sm"
const trigger = "justify-start w-full"
function CompanyDialog({ doc, ru, commit }: Props) {
  const [open, toggle] = useState(false)
  const [error, warn] = useState("")
  const [draft, set] = useState<Company>({})
  const [original, remember] = useState<Company>({})
  const fields = Object.keys(labels) as (keyof Company)[]
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          const values = core.company(doc)
          remember(values)
          set(values)
          warn("")
        }
        toggle(next)
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost" className={trigger}>
          <Building2 aria-hidden />
          {ru ? "Данные компании" : "Company details"}
        </Button>
      </DialogTrigger>
      <DialogContent className={dialogStyle}>
        <DialogHeader className="text-left">
          <DialogTitle>
            {ru ? "Данные компании" : "Company details"}
          </DialogTitle>
          <DialogDescription>
            {ru
              ? "Обновим совпадающие контакты и ссылки во всех секциях. Отдельные контакты филиалов сохранятся."
              : "Update matching contacts and links across the page. Separate branch contacts will stay unchanged."}
          </DialogDescription>
        </DialogHeader>
        <Form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            const values: Company = {}
            for (const key of fields)
              if ((draft[key] ?? "") !== (original[key] ?? ""))
                values[key] = draft[key]
            const action = { type: "company", values } as const
            const test = core.applyChange(doc, action)
            if (!test.ok) {
              const issue = test.issues[0]
              if (issue.code === "too_many_actions")
                warn(
                  ru
                    ? "В шапке уже три действия. Освободите место для телефона."
                    : "The header already has three actions. Make room for a phone number.",
                )
              else
                warn(
                  (ru ? "Проверьте поле «" : "Check “") +
                    (labels[issue.path.split(".")[1] as keyof Company]?.[
                      ru ? 0 : 1
                    ] ?? issue.path) +
                    (ru ? "»." : "”."),
                )
              return
            }
            if (commit(action)) toggle(false)
          }}
        >
          {fields.map((key) => (
            <Field key={key}>
              <FieldLabel htmlFor={"company-" + key}>
                {labels[key][ru ? 0 : 1]}
              </FieldLabel>
              <Input
                id={"company-" + key}
                type={
                  key === "phone" ? "tel" : key === "email" ? "email" : "text"
                }
                required={!!original[key]}
                value={draft[key] ?? ""}
                onChange={(event) => {
                  set({ ...draft, [key]: event.target.value })
                  warn("")
                }}
              />
            </Field>
          ))}
          {draft.address?.trim() &&
            !original.address &&
            doc.pages[0].sections.at(-1)?.variant !== "footer-04" &&
            !doc.pages[0].sections.some((s) => kind(s) === "contact") && (
              <p className="text-sm text-muted-foreground">
                {ru
                  ? "Чтобы показать новый адрес, переключим подвал на макет «Контакты»."
                  : "The footer will switch to Contacts to show the new address."}
              </p>
            )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                {ru ? "Отмена" : "Cancel"}
              </Button>
            </DialogClose>
            <Button type="submit">{ru ? "Сохранить" : "Save"}</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export function SiteTools(props: Props) {
  const { doc, ru, width, suggestions, commit, select } = props
  const [auto, showAuto] = useState(false)
  const [review, showReview] = useState(false)
  const issues = useMemo(() => core.audit(doc), [doc])
  const sections = doc.pages[0].sections
  const changes = suggestions.filter((s) => s.variant !== s.from)
  return (
    <div className="grid gap-1">
      <CompanyDialog {...props} />
      <Dialog open={auto} onOpenChange={showAuto}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className={trigger}>
            <LayoutTemplate aria-hidden />
            {ru ? "Подобрать макеты" : "Suggest layouts"}
          </Button>
        </DialogTrigger>
        <DialogContent className={dialogStyle}>
          <DialogHeader className="text-left">
            <DialogTitle>
              {ru ? "Подбор макетов" : "Layout suggestions"}
            </DialogTitle>
            <DialogDescription>
              {ru
                ? "Учитываем содержание и ширину предпросмотра (" +
                  width +
                  "). Выбранные макеты будут использоваться на всех устройствах."
                : "Based on content and preview width (" +
                  width +
                  "). The same layouts will be used on all devices."}
            </DialogDescription>
          </DialogHeader>
          {!changes.length && (
            <p>
              {ru
                ? "Текущие макеты уже подходят."
                : "Your layouts already fit."}
            </p>
          )}
          <ul className="divide-y">
            {changes.map((s) => {
              const index = sections.findIndex((i) => i.id === s.id)
              return (
                <li key={s.id} className="py-2">
                  <p className="font-medium">
                    {index + 1}. {sectionName(sections[index], ru)}
                  </p>
                  <p>
                    {layoutName(s.from, ru)} → {layoutName(s.variant, ru)}
                  </p>
                  <p className="text-muted-foreground">
                    {reasonText[s.reason][ru ? 0 : 1]}
                  </p>
                </li>
              )
            })}
          </ul>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{ru ? "Закрыть" : "Close"}</Button>
            </DialogClose>
            {!!changes.length && (
              <Button
                onClick={() => {
                  if (commit({ type: "auto", width })) showAuto(false)
                }}
              >
                {ru ? "Применить к странице" : "Apply to page"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={review} onOpenChange={showReview}>
        <DialogTrigger asChild>
          <Button size="sm" variant="ghost" className={trigger}>
            <ListChecks aria-hidden />
            {ru ? "Проверка сайта" : "Check site"}
            <span className="ms-auto text-muted-foreground tabular-nums">
              {issues.length}
            </span>
          </Button>
        </DialogTrigger>
        <DialogContent className={dialogStyle}>
          <DialogHeader className="text-left">
            <DialogTitle>{ru ? "Проверка сайта" : "Check site"}</DialogTitle>
            <DialogDescription>
              {ru
                ? "Проверяем данные проекта. Внешние ссылки и доставку заявок проверьте после запуска."
                : "Checks project data. Test external links and form delivery after launch."}
            </DialogDescription>
          </DialogHeader>
          {!issues.length && (
            <p>
              {ru
                ? "В данных проекта ошибок нет."
                : "No issues found in the project data."}
            </p>
          )}
          <ul className="min-w-0 divide-y">
            {issues.map((issue) => {
              const [, key, ...path] = issue.path.split(".")
              const index = issue.path.startsWith("content.")
                ? sections.findIndex((s) => s.contentId === key)
                : -1
              const section = sections[index]
              const label = (
                <span className="grid min-w-0 gap-1 text-left [overflow-wrap:anywhere]">
                  {section && (
                    <span className="font-medium">
                      {index + 1}. {sectionName(section, ru)}
                    </span>
                  )}
                  <span>
                    {messages[issue.code]?.[ru ? 0 : 1] ?? issue.code}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {section ? path.join(".") : issue.path}
                  </span>
                </span>
              )
              return (
                <li key={issue.code + issue.path} className="py-1">
                  {section ? (
                    <Button
                      variant="ghost"
                      className="h-auto w-full justify-between whitespace-normal py-2 font-normal"
                      onClick={() => {
                        showReview(false)
                        select(section.id)
                        requestAnimationFrame(() =>
                          document.getElementById("inspector-title")?.focus(),
                        )
                      }}
                    >
                      {label}
                      <ChevronRight aria-hidden />
                    </Button>
                  ) : (
                    label
                  )}
                </li>
              )
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  )
}
