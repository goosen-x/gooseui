"use client"
import { useState } from "react"
import { CompositionView } from "@/components/builder/composition-view"
import type { CompositionDocument } from "@/lib/blocks/composition"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/gooseui/ui/field"
import { OptionPicker } from "@/registry/gooseui/ui/option-picker"
import { Textarea } from "@/registry/gooseui/ui/textarea"
import s from "./home.module.css"

const labels = [
  ["Проекты", "Projects", "2", "10", "50"],
  ["Участники", "Members", "1", "5", "20"],
  ["Хранилище", "Storage", "5 GB", "50 GB", "1 TB"],
  ["История", "History", "7 d", "30 d", "90 d"],
  ["Гости", "Guests", "2", "20", "100"],
  ["Домены", "Domains", "1", "3", "10"],
]
function plans(
  ru: boolean,
  count: number,
  criteria: number,
  note: string,
): CompositionDocument {
  const features = labels.slice(0, criteria)
  return {
    version: 1,
    id: "subscriptions",
    intent: "pricing",
    title: ru ? "Тарифы" : "Plans",
    attributes: features.map(([ruLabel, enLabel], i) => ({
      id: "f" + i,
      label: ru ? ruLabel : enLabel,
    })),
    items: ["Start", "Team", "Studio"].slice(0, count).map((title, index) => ({
      id: "plan" + index,
      title,
      price: ru
        ? ["0 ₽", "990 ₽ в месяц", "2 990 ₽ в месяц"][index]
        : ["Free", "$10 per month", "$30 per month"][index],
      description: index === 0 && note.trim() ? note : undefined,
      values: Object.fromEntries(
        features.map((row, i) => [
          "f" + i,
          {
            state: "known" as const,
            text: ru
              ? row[index + 2]
                  .replace(" GB", " ГБ")
                  .replace(" TB", " ТБ")
                  .replace(" d", " дн.")
              : row[index + 2],
          },
        ]),
      ),
    })),
  }
}
function choices(values: string[]) {
  return values.map((value) => ({ value, label: value }))
}

export function CoreDemo({ ru }: { ru: boolean }) {
  const [count, setCount] = useState("2")
  const [criteria, setCriteria] = useState("2")
  const [note, setNote] = useState("")
  const example = ru
    ? "Если вы работаете самостоятельно, начните с бесплатного тарифа. Создайте первый проект, подключите свой домен и пригласите заказчика посмотреть результат. Когда к работе присоединятся коллеги, можно будет перейти на командный тариф и сохранить все настройки."
    : "Start with a free plan for solo projects. Connect a domain, publish your first page and invite a client to review it. When you start working with others, move to a team plan and keep your projects and settings."
  const reasons = ru
    ? {
        single: "Один тариф можно показать целиком.",
        cards: "Карточки помогают увидеть цену и условия каждого тарифа.",
        table: "В таблице проще сравнить условия по строкам.",
        list: "В списке у длинного описания больше места.",
      }
    : {
        single: "One plan fits in a single panel.",
        cards: "Cards keep each price and its features together.",
        table: "A table makes it easier to compare features row by row.",
        list: "A list gives the longer description room to wrap.",
      }
  return (
    <section id="core" className={s.section}>
      <div className={s.heading}>
        <p className={s.kicker}>
          GooseUI Core{" "}
          <span className={s.status}>
            {ru ? "В разработке" : "In development"}
          </span>
        </p>
        <h2>
          {ru ? "Содержание определяет дизайн" : "Content shapes the layout"}
        </h2>
        <p>
          {ru
            ? "Мы разрабатываем движок, который подбирает макет под данные. Добавьте тариф, сравните шесть условий или вставьте длинное описание. Core перестроит блок и объяснит выбор."
            : "We’re building an engine that picks a layout for your data. Add a plan, compare six features or paste a longer description. Core will rearrange the block and explain its choice."}
        </p>
      </div>
      <div className={s.experiment}>
        <div className={s.controls}>
          <FieldSet id="plans">
            <FieldLegend>{ru ? "Тарифы" : "Plans"}</FieldLegend>
            <OptionPicker
              options={choices(["1", "2", "3"])}
              value={count}
              onValueChange={setCount}
            />
          </FieldSet>
          <FieldSet id="criteria">
            <FieldLegend>
              {ru ? "Условия для сравнения" : "Features to compare"}
            </FieldLegend>
            <OptionPicker
              options={choices(["2", "4", "6"])}
              value={criteria}
              onValueChange={setCriteria}
            />
          </FieldSet>
          <Field>
            <FieldLabel htmlFor="plan-description">
              {ru ? "Описание тарифа Start" : "Start plan description"}
            </FieldLabel>
            <Textarea
              id="plan-description"
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                ru ? "Для тех, кто работает один" : "For people working solo"
              }
            />
          </Field>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setNote(note === example ? "" : example)}
          >
            {note === example
              ? ru
                ? "Убрать пример"
                : "Clear example"
              : ru
                ? "Вставить длинный текст"
                : "Insert long text"}
          </Button>
        </div>
        <div className={s.result}>
          <CompositionView
            doc={plans(ru, Number(count), Number(criteria), note)}
            locale={ru ? "ru" : "en"}
            layoutNote={(layout) => (
              <p role="status" className={s.reason}>
                {reasons[layout]}
              </p>
            )}
          />
        </div>
      </div>
    </section>
  )
}
