"use client"
import { useState, useEffect } from "react"
import { ArrowDown, ArrowUpRight, Sun, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/button"
import { WeeklyHours } from "@/components/ui/weekly-hours"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Booking } from "./booking"
import { requestSchedule, type Appointment } from "./schedule"

const menu = [
  {
    section: "Закуски",
    items: [
      ["Буррата с томатами", "Базилик, оливковое масло, фокачча", "860"],
      ["Вителло тоннато", "Телятина, крем из тунца, каперсы", "820"],
      ["Брускетта со страчателлой", "Печёный перец, анчоусы, чабрец", "540"],
    ],
  },
  {
    section: "Паста",
    items: [
      ["Паппарделле с рагу", "Томлёная говядина, красное вино", "980"],
      ["Тортеллони с рикоттой", "Шпинат, шалфей, коричневое масло", "920"],
      ["Спагетти алле вонголе", "Моллюски, чеснок, петрушка, лимон", "1120"],
    ],
  },
  {
    section: "Десерты",
    items: [
      ["Тирамису", "Савоярди, маскарпоне, эспрессо", "520"],
      ["Панна-котта", "Ваниль, печёная слива, миндаль", "490"],
      ["Аффогато", "Сливочное джелато и двойной эспрессо", "410"],
    ],
  },
]
export default function Sera() {
  const [category, choose] = useState(1),
    [hours, view] = useState(false),
    [open, show] = useState(false),
    [saved, set] = useState<Appointment | null>(null)
  useEffect(() => {
    requestSchedule()
      .then((r) => set(r.data.appointment))
      .catch(() => {})
  }, [])
  const reserve = () => show(true)
  return (
    <>
      <main>
        <section className="cover" id="home">
          <header className="frame">
            <a className="logo" href="#home">
              <Sun />
              Sera
            </a>
            <nav>
              <a href="#menu">Меню</a>
              <a href="#about">О бистро</a>
              <Button variant="link" onClick={() => view(true)}>
                Часы работы
              </Button>
            </nav>
            <Button variant="outline" className="headbook" onClick={reserve}>
              <CalendarDays />
              {saved ? "Моя бронь" : "Бронь столика"}
            </Button>
          </header>
          <div className="frame intro">
            <p className="caps">Итальянское бистро</p>
            <h1>
              Вечер
              <br />
              <em>в Sera</em>
            </h1>
            <p>
              Паста ручной работы, сезонные продукты
              <br />и долгие ужины за одним столом.
            </p>
            <Button className="reserve" onClick={reserve}>
              {saved ? "Моя бронь" : "Забронировать столик"}
              <ArrowUpRight />
            </Button>
          </div>
          <div className="frame below">
            <a href="#menu">
              <ArrowDown />
              Смотреть меню
            </a>
            <p>Ежедневно &nbsp; 14:00 — 22:00</p>
          </div>
        </section>
        <section className="frame block" id="menu">
          <div
            className="plate"
            role="img"
            aria-label={menu[category].items[0][0]}
            style={{
              backgroundPosition: ["left top", "right top", "left bottom"][
                category
              ],
            }}
          />
          <div>
            <p className="caps">La cucina</p>
            <h2>Меню бистро</h2>
            <div className="courses">
              {menu.map((m, i) => (
                <Button
                  key={m.section}
                  variant="link"
                  onClick={() => choose(i)}
                  aria-pressed={i === category}
                >
                  {m.section}
                </Button>
              ))}
            </div>
            {menu[category].items.map(([name, desc, price]) => (
              <article key={name}>
                <h3>{name}</h3>
                <span>{price} ₽</span>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="frame block" id="about">
          <div>
            <p className="caps">La sera</p>
            <h2>За нашим столом</h2>
            <p>
              По-итальянски sera значит «вечер». К ужину мы раскатываем пасту,
              печём фокаччу и ставим на стол оливковое масло. Выбирайте
              несколько закусок на всех и оставьте место для тирамису.
            </p>
            <Button className="reserve" onClick={reserve}>
              {saved ? "Моя бронь" : "Выбрать дату"} <ArrowUpRight />
            </Button>
          </div>
          <div
            className="plate room"
            role="img"
            aria-label="Зал с деревянными столиками у окна"
          />
        </section>
      </main>
      <footer className="frame">
        <a href="#home" className="logo">
          <Sun />
          Sera
        </a>
        <Button variant="link" onClick={() => view(true)}>
          Часы работы
        </Button>
        <span>Демо бистро</span>
      </footer>
      <Dialog open={hours} onOpenChange={view}>
        <DialogContent className="short">
          <DialogTitle>Часы работы</DialogTitle>
          <DialogDescription className="notice">
            Бронируем столик на два часа. Последняя посадка в 20:00.
          </DialogDescription>
          <WeeklyHours
            readOnly
            value={(
              [
                "monday",
                "tuesday",
                "wednesday",
                "thursday",
                "friday",
                "saturday",
                "sunday",
              ] as const
            ).map((day) => ({
              day,
              enabled: true,
              start: "14:00",
              end: "22:00",
            }))}
            labels={{
              legend: "Расписание",
              days: {
                monday: "Пн",
                tuesday: "Вт",
                wednesday: "Ср",
                thursday: "Чт",
                friday: "Пт",
                saturday: "Сб",
                sunday: "Вс",
              },
              closed: "Выходной",
              opening: "Открытие",
              closing: "Закрытие",
            }}
          />
        </DialogContent>
      </Dialog>
      {open && (
        <Booking
          initial={saved ?? { party: 1, date: "", time: "" }}
          saved={!!saved}
          onSave={(data) => set(data.appointment)}
          close={() => show(false)}
          select={() => {}}
        />
      )}
    </>
  )
}
