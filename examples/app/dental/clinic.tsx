"use client"
import { useEffect, useState, type CSSProperties } from "react"

import {
  ArrowUpRight,
  ArrowRight,
  Images,
  ChevronsLeftRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react"
import { BurgerButton } from "@/components/ui/burger-button"
import { ScrollToTopPill } from "@/components/ui/scroll-to-top"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { CompareSlider } from "@/components/ui/compare-slider"
import { DetailsAccordion } from "@/components/ui/details-accordion"
import { Booking, QuickDates } from "./booking"
import {
  services,
  requestSchedule,
  type Availability,
  type Appointment,
} from "./schedule"

const nav = [
  ["Услуги", "services"],
  ["Наши работы", "works"],
  ["О клинике", "about"],
  ["Вопросы", "faq"],
]
const examples = [
  {
    title: "Керамические виниры",
    description:
      "Изменение формы передних зубов и закрытие промежутка между ними.",
    service: 3,
  },
  {
    title: "Отбеливание зубов",
    description:
      "Более светлый оттенок эмали с сохранением естественной формы зубов.",
    service: 2,
  },
  {
    title: "Реставрация скола",
    description: "Восстановление края переднего зуба композитным материалом.",
    service: 3,
  },
]
const questions = [
  [
    "Что будет на первом приёме?",
    "Врач обсудит с вами, что вас беспокоит, проведёт осмотр и объяснит возможные варианты лечения. Стоимость и последовательность процедур вы обсудите до начала лечения.",
  ],
  [
    "Можно ли записать ребёнка?",
    "Да. При выборе даты укажите услугу «Детская стоматология». На первом приёме ребёнок сможет познакомиться с врачом и освоиться в кабинете.",
  ],
  [
    "Как выбрать услугу, если я сомневаюсь?",
    "Выберите «Консультация». На встрече врач поможет определить, какой специалист нужен и с чего начать.",
  ],
  [
    "Как изменить дату или отменить запись?",
    "Откройте «Моя запись» вверху страницы в том же браузере, в котором записывались. Выберите «Изменить» или «Отменить запись». В деморежиме доступна одна активная запись на браузер.",
  ],
]
function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Denta, на главную">
      <img src="/examples/dental/mark.svg" alt="" />
      Denta
    </a>
  )
}

function Gallery({ book }: { book: (service: number) => void }) {
  const [index, setIndex] = useState<number | null>(null)

  function show(next: number) {
    setIndex((next + examples.length) % examples.length)
  }
  const active = index !== null ? examples[index] : null
  return (
    <section className="wrap section" id="works">
      <div className="section-title">
        <h2>Наши работы</h2>
        <p>Демонстрационные изображения до и после лечения</p>
      </div>
      <div className="examples">
        {examples.map((entry, i) => (
          <Button
            variant="ghost"
            key={entry.title}
            className="example"
            onClick={() => show(i)}
          >
            <span
              className="photo"
              style={{ "--row": i * 50 + "%" } as CSSProperties}
            >
              <span className="compare-icon">
                <ChevronsLeftRight /> До / После
              </span>
            </span>
            <span className="caption">
              {entry.title}
              <ArrowUpRight />
            </span>
          </Button>
        ))}
      </div>
      {active && index !== null && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setIndex(null)
          }}
        >
          <DialogContent className="work-modal">
            <DialogTitle>{active.title}</DialogTitle>
            <DialogDescription className="notice">
              Иллюстрация · {active.description}
            </DialogDescription>
            <CompareSlider
              key={index}
              className="comparison"
              style={{ "--row": index * 50 + "%" } as CSSProperties}
              before={<div className="photo before" />}
              after={<div className="photo" />}
              sliderLabel="Сравнить до и после"
              beforeLabel="До"
              afterLabel="После"
              step={1}
            />
            <div className="gallery-actions">
              <Button
                variant="ghost"
                size="icon"
                className="icon-btn"
                onClick={() => show(index - 1)}
                aria-label="Предыдущая работа"
              >
                <ChevronLeft />
              </Button>
              <span>
                {index + 1} / {examples.length}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="icon-btn"
                onClick={() => show(index + 1)}
                aria-label="Следующая работа"
              >
                <ChevronRight />
              </Button>
              <Button
                className="pill"
                onClick={() => {
                  setIndex(null)
                  book(active.service)
                }}
              >
                Записаться <ArrowUpRight />
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  )
}

export default function Clinic({
  initial,
}: {
  initial: Availability["slots"]
}) {
  const [menu, setMenu] = useState(false)
  const [slots, setSlots] = useState(initial)
  const [date, setDate] = useState(() =>
    Object.keys(slots).find((k) => slots[k].length)!,
  )
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [modal, setModal] = useState<{
    item: Appointment
    saved: boolean
  } | null>(null)
  function applySchedule({ slots, appointment }: Availability) {
    setSlots(slots)
    setDate((d) =>
      slots[d]?.length
        ? d
        : (Object.keys(slots).find((k) => slots[k].length) ?? ""),
    )
    setAppointment(appointment)
  }
  useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const { data } = await requestSchedule()
        if (active) applySchedule(data)
      } catch {
        /* The dialog offers a retry if the demo server is offline. */
      }
    }
    void refresh()
    const timer = setInterval(refresh, 60000)
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Element && !e.target.closest("header"))
        setMenu(false)
    }
    window.addEventListener("pointerdown", outside)
    const closeMenu = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false)
    }
    window.addEventListener("keydown", closeMenu)
    window.addEventListener("focus", refresh)
    return () => {
      window.removeEventListener("pointerdown", outside)
      active = false
      clearInterval(timer)
      window.removeEventListener("keydown", closeMenu)
      window.removeEventListener("focus", refresh)
    }
  }, [])
  function book(service = 0) {
    setMenu(false)
    setModal({ item: { service, date, time: "" }, saved: false })
  }
  return (
    <>
      <main>
        <div id="top" className="top">
          <header className="wrap">
            <Logo />
            <nav
              aria-label="Основное меню"
              id="nav"
              className={menu ? "expanded" : ""}
            >
              {nav.map(([title, url]) => (
                <a key={url} href={"#" + url} onClick={() => setMenu(false)}>
                  {title}
                </a>
              ))}
            </nav>
            <Button
              className="pill header-btn"
              onClick={() =>
                appointment
                  ? setModal({ item: appointment, saved: true })
                  : book()
              }
            >
              {appointment ? "Моя запись" : "Записаться"}
              <ArrowUpRight />
            </Button>
            <BurgerButton
              className="menu icon-btn"
              appearance="ghost"
              aria-controls="nav"
              open={menu}
              onOpenChange={setMenu}
              labels={{ open: "Открыть меню", close: "Закрыть меню" }}
            />
          </header>
          <div className="wrap hero">
            <div className="hero-text">
              <h1>
                Стоматология
                <br />с заботой{" "}
                <em>
                  о вас
                  <svg viewBox="0 0 174 20" fill="none" aria-hidden="true">
                    <path
                      d="M3 3Q78 29 171 2"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </em>
              </h1>
              <p>
                Лечение, профилактика и эстетика улыбки
                <br className="desktop" /> для взрослых и детей в одной клинике.
              </p>
              <div className="actions">
                <Button className="pill main-btn" onClick={() => book()}>
                  Записаться на приём
                  <ArrowUpRight />
                </Button>
                <Button asChild className="pill gallery-btn" variant="outline">
                  <a href="#works">
                    <Images />
                    Наши работы
                  </a>
                </Button>
              </div>
            </div>
            <img
              className="molar"
              src="/examples/dental/images/molar.webp"
              fetchPriority="high"
              alt=""
            />
          </div>
          <div className="wrap">
            <QuickDates
              slots={slots}
              date={date}
              select={setDate}
              open={() => book()}
            />
          </div>
        </div>
        <Gallery book={book} />
        <section id="services" className="wrap section split">
          <h2>Услуги</h2>
          <DetailsAccordion
            name="service"
            items={services.map((s, i) => ({
              title: s.title,
              content: (
                <>
                  <p>{s.info}</p>
                  <Button
                    variant="link"
                    className="p-0"
                    onClick={() => book(i)}
                  >
                    Записаться <ArrowRight />
                  </Button>
                </>
              ),
            }))}
          />
        </section>
        <section id="about" className="about">
          <div className="wrap">
            <figure>
              <img
                alt="Светлый стоматологический кабинет с сиреневым креслом"
                loading="lazy"
                src="/examples/dental/images/clinic.webp"
              />
              <figcaption>Визуализация кабинета</figcaption>
            </figure>
            <div>
              <h2>О клинике</h2>
              <p>
                Denta — семейная стоматология. Здесь можно познакомить ребёнка с
                первым зубным врачом, пройти плановый осмотр или обсудить, как
                изменить улыбку.
              </p>
              <p>
                Начинаем с разговора. Вы рассказываете, что вас беспокоит, а
                врач объясняет, как пройдёт приём, и вместе с вами составляет
                план лечения.
              </p>
              <Button className="pill" onClick={() => book()}>
                <CalendarDays />
                Выбрать дату
              </Button>
            </div>
          </div>
        </section>
        <section id="faq" className="wrap section split">
          <h2>Частые вопросы</h2>
          <DetailsAccordion
            name="faq"
            items={questions.map(([title, answer]) => ({
              title,
              content: <p>{answer}</p>,
            }))}
          />
        </section>
      </main>
      <footer>
        <div className="wrap">
          <Logo />
          <p>Демосайт · Расписание и примеры работ условные</p>
        </div>
      </footer>
      <ScrollToTopPill label="Наверх" href="#top" />
      {modal && (
        <Booking
          initial={modal.item}
          saved={modal.saved}
          close={() => setModal(null)}
          onSave={applySchedule}
          select={setDate}
        />
      )}
    </>
  )
}
