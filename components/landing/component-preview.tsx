"use client"

import { ArrowRight } from "lucide-react"
import { useState } from "react"
import { Link } from "@/i18n/navigation"
import { BookingCalendar } from "@/registry/gooseui/ui/booking-calendar"
import { Button } from "@/registry/gooseui/ui/button"
import { DataTable } from "@/registry/gooseui/ui/data-table"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Form } from "@/registry/gooseui/ui/form"
import { Input } from "@/registry/gooseui/ui/input"
import { Label } from "@/registry/gooseui/ui/label"
import { Switch } from "@/registry/gooseui/ui/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/gooseui/ui/tabs"
import s from "./home.module.css"

const slots = {
  "2027-02-03": ["10:00", "11:30", "15:00"],
  "2027-02-05": ["12:00", "14:00"],
  "2027-02-09": ["10:00", "12:30", "14:00", "16:30"],
  "2027-02-11": ["14:00", "15:30", "18:00"],
  "2027-02-12": ["10:00", "17:30"],
  "2027-02-17": ["09:30", "15:00", "16:00"],
  "2027-02-24": ["11:00", "15:30"],
  "2027-03-04": ["13:00", "16:00"],
}

function Booking({ ru }: { ru: boolean }) {
  const [result, show] = useState("")
  return (
    <div onChange={() => show("")}>
      <BookingCalendar
        locale={ru ? "ru-RU" : "en-GB"}
        weekStartsOn={1}
        slots={slots}
        today="2027-02-01"
        defaultDate="2027-02-09"
        labels={
          ru
            ? {
                previousMonth: "Предыдущий месяц",
                nextMonth: "Следующий месяц",
                timeHeading: "Свободное время",
                selectDay: "Выберите выделенную дату",
                noTimes: "Свободного времени нет",
                unavailable: "нет свободного времени",
                book: "Выбрать время",
                booking: "Выбираем…",
                error: "Выберите другое время",
              }
            : { book: "Select time" }
        }
        onBook={(date, time) =>
          show(
            new Intl.DateTimeFormat(ru ? "ru" : "en-GB", {
              day: "numeric",
              month: "long",
              timeZone: "UTC",
            }).format(new Date(date)) +
              ", " +
              time,
          )
        }
      />
      <p role="status" className={s.note}>
        {result
          ? (ru ? "Вы выбрали " : "You selected ") + result
          : ru
            ? "Демо. Запись никуда не отправляется."
            : "Demo only. No appointment will be made."}
      </p>
    </div>
  )
}

function Schedule({ ru }: { ru: boolean }) {
  const data = [
    ["Leia", "10:00", 2],
    ["Leo", "11:30", 3],
    ["Mia", "12:00", 1],
    ["Maks", "14:30", 4],
    ["Elena", "16:00", 2],
  ].map(([name, time, count]) => ({ name: String(name), time, count }))
  return (
    <DataTable
      data={data}
      getRowId={(r) => r.name}
      searchable
      caption={ru ? "Бронирования" : "Bookings"}
      labels={
        ru
          ? {
              table: "Бронирования",
              search: "Найти по имени",
              searchPlaceholder: "Найти по имени",
              scrollLeft: "Прокрутить влево",
              scrollRight: "Прокрутить вправо",
            }
          : { searchPlaceholder: "Search by name" }
      }
      noMatchState={ru ? "Совпадений нет" : "No matches"}
      columns={[
        {
          id: "name",
          header: ru ? "Имя" : "Name",
          accessor: (r) => r.name,
          sortable: true,
        },
        {
          id: "time",
          header: ru ? "Время" : "Time",
          accessor: (r) => r.time,
          sortable: true,
        },
        {
          id: "count",
          header: ru ? "Мест" : "Seats",
          accessor: (r) => r.count,
          sortable: true,
          numeric: true,
        },
      ]}
    />
  )
}

function Reminder({ ru }: { ru: boolean }) {
  const [result, set] = useState("")
  return (
    <Form
      className={s.form}
      onChange={() => set("")}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const address = String(data.get("email"))
        set(
          data.has("reminder")
            ? (ru ? "Напоминание включено для " : "Reminders on for ") + address
            : (ru ? "Напоминание отключено для " : "Reminders off for ") +
                address,
        )
      }}
    >
      <h3>{ru ? "Напоминание о занятии" : "Class reminder"}</h3>
      <Field>
        <FieldLabel htmlFor="demo-email">
          {ru ? "Электронная почта" : "Email address"}
        </FieldLabel>
        <Input
          id="demo-email"
          name="email"
          type="email"
          required
          autoComplete="off"
          placeholder="you@example.com"
        />
      </Field>
      <Label className={s.toggle}>
        <Switch name="reminder" defaultChecked />
        {ru ? "Напомнить за час до начала" : "Remind me one hour before class"}
      </Label>
      <Button type="submit">{ru ? "Проверить форму" : "Test form"}</Button>
      <p role="status" className={s.note}>
        {result ||
          (ru
            ? "Демо. Адрес остаётся в браузере."
            : "Demo only. Your email stays in the browser.")}
      </p>
    </Form>
  )
}

export function ComponentPreview({ ru }: { ru: boolean }) {
  const [demo, set] = useState("booking-calendar")
  const examples = [
    [
      "booking-calendar",
      ru ? "Запись" : "Booking",
      ru
        ? "Выберите день и свободное время для занятия. Календарь покажет только доступные варианты."
        : "Choose a day and time for a class. The calendar only offers available slots.",
    ],
    [
      "data-table",
      ru ? "Таблица" : "Table",
      ru
        ? "Найдите гостя по имени или нажмите на заголовок столбца, чтобы отсортировать записи."
        : "Look up a guest by name or sort bookings by clicking a column header.",
    ],
    [
      "form",
      ru ? "Форма" : "Form",
      ru
        ? "Введите адрес, настройте напоминание и проверьте, как форма реагирует на опечатку в почте."
        : "Enter an address, set a reminder and see how the form handles an invalid email.",
    ],
  ]
  return (
    <section id="components" className={s.section}>
      <Tabs value={demo} onValueChange={set} className={s.split}>
        <div className={s.heading}>
          <p className={s.kicker}>{ru ? "Компоненты" : "Components"}</p>
          <h2>{ru ? "Попробуйте до установки" : "Try before you install"}</h2>
          <TabsList aria-label={ru ? "Пример компонента" : "Component demo"}>
            {examples.map(([slug, label]) => (
              <TabsTrigger key={slug} value={slug}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <p>{examples.find(([slug]) => demo === slug)?.[2]}</p>
          <Link href={"/docs/components/" + demo} className={s.link}>
            {ru ? "Код и документация" : "Code and docs"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className={s.playground}>
          <TabsContent value="booking-calendar">
            <Booking ru={ru} />
          </TabsContent>
          <TabsContent value="data-table">
            <Schedule ru={ru} />
          </TabsContent>
          <TabsContent value="form">
            <Reminder ru={ru} />
          </TabsContent>
        </div>
      </Tabs>
    </section>
  )
}
