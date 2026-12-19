import { PhoneInput } from "@/components/ui/phone-input"
import { Form } from "@/components/ui/form"
import { AddToCalendar } from "@/components/ui/add-to-calendar"
import { useState, useRef, useEffect, type FormEvent } from "react"
import {
  CalendarDays,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
} from "lucide-react"
import { BookingCalendar } from "@/components/ui/booking-calendar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  displayDate,
  schedule,
  services,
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
export function QuickDates({
  slots,
  date,
  select,
  open,
}: {
  slots: Schedule
  date: string
  select: (d: string) => void
  open: () => void
}) {
  const keys = Object.keys(slots).filter((k) => slots[k].length)
  const [offset, setOffset] = useState(0)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const handle = () => setCompact(window.innerWidth < 900)
    handle()
    window.addEventListener("resize", handle)
    return () => window.removeEventListener("resize", handle)
  }, [])
  const count = compact ? 5 : 7
  const start = Math.max(0, Math.min(keys.length - count, offset))
  const week = keys.slice(start, start + count)
  const current = week.includes(date) ? date : week[0]
  const move = (diff: number) => {
    const next = Math.max(0, Math.min(keys.length - count, start + diff))
    setOffset(next)
    select(keys[next])
  }
  useEffect(() => {
    if (!week.includes(date)) setOffset(Math.max(0, keys.indexOf(date)))
  }, [date, compact, keys.length])
  if (!current)
    return (
      <section className="quick">
        Свободных мест пока нет. Попробуйте позже.
      </section>
    )
  return (
    <section className="quick" aria-label="Быстрый выбор даты">
      <Button
        variant="ghost"
        className="month"
        onClick={open}
        aria-label="Открыть календарь"
      >
        <span className="month-icon">
          <CalendarDays />
        </span>
        <span>
          Выберите дату
          <small>
            {displayDate(current, { month: "long", year: "numeric" }).replace(
              " г.",
              "",
            )}
          </small>
        </span>
      </Button>
      <div className="dates">
        <Button
          variant="ghost"
          className="week-nav"
          aria-label="Предыдущие даты"
          disabled={!start}
          onClick={() => move(-count)}
        >
          <ChevronLeft />
        </Button>
        {week.map((d) => (
          <Button
            variant="ghost"
            key={d}
            className="day"
            aria-pressed={current === d}
            onClick={() => select(d)}
            aria-label={displayDate(d)}
          >
            <span>{displayDate(d, { weekday: "short" })}</span>
            <b>{Number(d.slice(-2))}</b>
          </Button>
        ))}
        <Button
          variant="ghost"
          className="week-nav"
          aria-label="Следующие даты"
          disabled={start + count >= keys.length}
          onClick={() => move(count)}
        >
          <ChevronRight />
        </Button>
      </div>
      <Button className="pill time-button" onClick={open}>
        Выбрать время <ArrowRight />
      </Button>
    </section>
  )
}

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
        setError("Активной записи больше нет. Выберите новое время.")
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
            ? "Запись на приём"
            : step === "contacts"
              ? "Ваши контакты"
              : "Вы записаны · демо"}
        </DialogTitle>
        <DialogDescription className="notice">
          {step === "done"
            ? "Запись сохранена в этом браузере. Клиника не получала заявку."
            : existing
              ? "Новая демозапись заменит вашу текущую после подтверждения."
              : "Приём длится 30 минут. Расписание демонстрационное."}
        </DialogDescription>
        {error && <p role="alert">{error}</p>}
        {step === "calendar" ? (
          <>
            <Field className="field">
              <FieldLabel htmlFor="service">Услуга</FieldLabel>
              <Select
                id="service"
                size="lg"
                value={String(item.service)}
                onValueChange={(value) =>
                  setItem({ ...item, service: Number(value) })
                }
              >
                {services.map((service, i) => (
                  <SelectOption key={service.title} value={String(i)}>
                    {service.title}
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
                note="По времени клиники"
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
                <strong>{services[item.service].title}</strong>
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
                      ? "Изменить запись"
                      : "Подтвердить запись"}{" "}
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
                  filename="denta"
                  event={{
                    title: "Denta (демо) — " + services[item.service].title,
                    start: item.date + "T" + item.time,
                    duration: 30,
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
                      Отменить запись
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
