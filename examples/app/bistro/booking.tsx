import { PhoneInput } from "@/components/ui/phone-input"
import { Form } from "@/components/ui/form"
import { AddToCalendar } from "@/components/ui/add-to-calendar"
import { useState, useRef, useEffect, type FormEvent } from "react"
import { CalendarDays, ArrowRight, ArrowLeft, Check } from "lucide-react"
import { BookingCalendar } from "@/components/ui/booking-calendar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  displayDate,
  schedule,
  parties,
  requestSchedule,
  type Availability,
  type Appointment,
} from "./schedule"

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Select, SelectOption } from "@/components/ui/select"

type Schedule = ReturnType<typeof schedule>
const labels = {
  previousMonth: "Предыдущий месяц",
  nextMonth: "Следующий месяц",
  timeHeading: "Свободное время",
  selectDay: "Выберите доступный день.",
  noTimes: "В этом месяце нет свободных мест.",
  unavailable: "нет свободного времени",
  book: "Продолжить",
  booking: "Загрузка…",
  error: "Не удалось выбрать время. Попробуйте ещё раз.",
}

export function Booking({
  initial,
  saved,
  close,
  onSave,
  select,
}: {
  initial: Appointment
  saved: boolean
  close: () => void
  onSave: (value: Availability) => void
  select: (date: string) => void
}) {
  const [step, setStep] = useState(saved ? "done" : "calendar")
  const [item, setItem] = useState(initial)
  const [slots, setSlots] = useState<Schedule>({})
  const [existing, setExisting] = useState(saved)
  const [pending, setPending] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [valid, setValid] = useState(false)
  const [error, setError] = useState("")
  const [field, setField] = useState("")
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus()
  }, [step])
  const keys = Object.keys(slots)
  const selected = slots[item.date]?.length
    ? item.date
    : keys.find((k) => slots[k].length)

  async function load() {
    setError("")
    try {
      const { data } = await requestSchedule()
      setSlots(data.slots)
      setExisting(Boolean(data.appointment))
      if (saved && data.appointment) setItem(data.appointment)
      if (saved && !data.appointment) {
        setStep("calendar")
        setError("Активной брони больше нет. Выберите новое время.")
      }
      onSave(data)
    } catch {
      setError("Не удалось загрузить расписание. Попробуйте ещё раз.")
    }
  }
  useEffect(() => {
    void load()
  }, [])

  async function save(change: Appointment | null) {
    setPending(true)
    setError("")
    try {
      const { data, conflict } = await requestSchedule(change)
      onSave(data)
      setSlots(data.slots)
      if (conflict) {
        setStep("calendar")
        setError("Это время уже недоступно. Выберите другой вариант.")
      } else if (change) {
        setExisting(true)
        setStep("done")
      } else close()
    } catch {
      setError(
        "Разрешите сайту сохранять данные в браузере и попробуйте ещё раз.",
      )
    } finally {
      setPending(false)
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault()

    if (!/\p{L}.*\p{L}/u.test(name.trim())) {
      setField("name")
      setError("Введите имя, минимум две буквы.")
      return
    }
    if (!valid) {
      setField("phone")
      setError("Введите номер полностью.")
      return
    }
    void save(item)
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) close()
      }}
    >
      <DialogContent className={step === "calendar" ? "booking" : "short"}>
        {step === "done" && (
          <span className="success">
            <Check />
          </span>
        )}
        <DialogTitle tabIndex={-1} ref={title}>
          {step === "calendar"
            ? "Бронь столика"
            : step === "contacts"
              ? "Ваши контакты"
              : "Столик забронирован · демо"}
        </DialogTitle>
        <DialogDescription className="notice">
          {step === "done"
            ? "Бронь сохранена в этом браузере. Бистро не получало заявку."
            : existing
              ? "Новая бронь заменит текущую после подтверждения."
              : "Столик на два часа · демонстрационное расписание."}
        </DialogDescription>
        {error && <p role="alert">{error}</p>}
        {step === "calendar" ? (
          <>
            <Field className="field">
              <FieldLabel htmlFor="party">Количество гостей</FieldLabel>
              <Select
                id="party"
                size="lg"
                value={String(item.party)}
                onValueChange={(value) =>
                  setItem({ ...item, party: Number(value) })
                }
              >
                {parties.map((party, i) => (
                  <SelectOption key={party.title} value={String(i)}>
                    {party.title}
                  </SelectOption>
                ))}
              </Select>
            </Field>
            {!keys.length ? (
              error ? (
                <Button variant="link" className="back" onClick={load}>
                  Повторить
                </Button>
              ) : (
                <p role="status">Загружаем расписание…</p>
              )
            ) : !selected ? (
              <p>Нет свободных мест. Попробуйте позже.</p>
            ) : (
              <BookingCalendar
                slots={slots}
                defaultDate={selected}
                minDate={keys[0]}
                maxDate={keys.at(-1)}
                locale="ru-RU"
                labels={labels}
                note="Последняя посадка в 20:00"
                onDateChange={(d) => {
                  setError("")
                  select(d)
                }}
                onBook={(date, time) => {
                  setItem({ ...item, date, time })
                  select(date)
                  setError("")
                  setStep("contacts")
                }}
              />
            )}
          </>
        ) : (
          <>
            <div className="summary">
              <CalendarDays />
              <div>
                <strong>{parties[item.party].title}</strong>
                <p>
                  {displayDate(item.date)} в {item.time}
                </p>
              </div>
            </div>
            {step === "contacts" ? (
              <Form
                className="gap-0"
                onSubmit={submit}
                noValidate
                onChange={() => {
                  setField("")
                  setError("")
                }}
              >
                <Field className="field" invalid={field === "name"}>
                  <FieldLabel htmlFor="name">Имя</FieldLabel>
                  <Input
                    id="name"
                    autoComplete="off"
                    required
                    maxLength={70}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={field === "name"}
                    placeholder="Ваше имя"
                  />
                </Field>
                <Field className="field" invalid={field === "phone"}>
                  <FieldLabel htmlFor="phone">Телефон</FieldLabel>
                  <PhoneInput
                    id="phone"
                    required
                    defaultCountry="RU"
                    locale="ru"
                    labels={{
                      country: "Страна",
                      search: "Найти страну",
                      empty: "Нет совпадений",
                      required: "Введите телефон",
                      incomplete: "Введите номер полностью",
                    }}
                    value={phone}
                    onValueChange={(v, meta) => {
                      setPhone(v)
                      setValid(meta.isValid)
                    }}
                    aria-invalid={field === "phone"}
                  />
                </Field>
                <p className="notice">
                  Введите вымышленные данные. Имя и телефон не отправляются на
                  сервер.
                </p>
                <Button disabled={pending} type="submit" className="pill full">
                  {pending
                    ? "Сохраняем…"
                    : existing
                      ? "Изменить бронь"
                      : "Подтвердить бронь"}{" "}
                  <ArrowRight />
                </Button>
                <Button
                  variant="link"
                  type="button"
                  disabled={pending}
                  className="back"
                  onClick={() => {
                    setStep("calendar")
                    setError("")
                  }}
                >
                  <ArrowLeft /> Изменить дату и время
                </Button>
              </Form>
            ) : (
              <>
                <AddToCalendar
                  className="w-full"
                  filename="sera"
                  event={{
                    title: "Sera (демо) — " + parties[item.party].title,
                    start: item.date + "T" + item.time,
                    duration: 120,
                  }}
                  labels={{
                    trigger: "Добавить в календарь",
                    ics: "Скачать .ics",
                  }}
                />
                {confirmCancel ? (
                  <div className="appointment-actions">
                    <Button
                      variant="link"
                      disabled={pending}
                      onClick={() => setConfirmCancel(false)}
                    >
                      Оставить
                    </Button>
                    <Button
                      variant="link"
                      disabled={pending}
                      onClick={() => save(null)}
                    >
                      {pending ? "Отменяем…" : "Да, отменить"}
                    </Button>
                  </div>
                ) : (
                  <div className="appointment-actions">
                    <Button
                      variant="link"
                      onClick={() => {
                        setStep("calendar")
                        setError("")
                      }}
                    >
                      Изменить
                    </Button>
                    <Button
                      variant="link"
                      onClick={() => setConfirmCancel(true)}
                    >
                      Отменить бронь
                    </Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
