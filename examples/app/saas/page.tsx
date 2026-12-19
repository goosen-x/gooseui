"use client"
import { useEffect, useState } from "react"
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  Download,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Plus,
  Users,
} from "lucide-react"
import { DataTable } from "@/components/ui/data-table"
import { Chart } from "@/components/ui/chart"
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarInset,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarMenuButton,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Select, SelectOption } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
const base = ["Атлас", "Вектор", "Парус", "Маяк", "Орбита", "Спектр"]
const colors = [
  "#4260fa",
  "#ff9057",
  "#16a57b",
  "#8958df",
  "#cd589c",
  "#1685a2",
]
const format = (v: number) => v.toLocaleString("ru-RU")
const sum = (values: number[]) => values.reduce((n, x) => n + x, 0)
const navigation = [
  { label: "Обзор", Icon: LayoutDashboard },
  { label: "Динамика", Icon: Activity },
  { label: "Проекты", Icon: FolderKanban },
]
const headings = ["Завершено задач", "Часы работы", "Участники"]
const icons = [CheckCircle2, Clock3, Users]
const periodEnd = new Date("2026-12-18T12:00:00Z").getTime()
const calendar = (offset: number) =>
  new Date(periodEnd + offset * 86400000).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  })
function aggregate(name: string, i: number, days: number) {
  const people = i < base.length ? [12, 9, 7, 6, 5, 4][i] : 0
  const history = Array.from({ length: days * 2 }, (_, j) => {
    const t = 60 - 2 * days + j
    return people
      ? Math.round(
          people *
            (0.8 +
              0.014 * t +
              0.4 * Math.sin(t * 0.71) +
              0.31 * Math.sin(t * 1.89) +
              0.19 * Math.sin(t * 0.43 + i) +
              0.18 * Math.cos(t * 2.15 + i)),
        )
      : 0
  })
  const current = history.slice(-days),
    previous = history.slice(0, days)
  const hours = (tasks: number[]) =>
    tasks.map((x) => Math.round(x * (1.2 + 0.22 * i)))
  return {
    name,
    i,
    people,
    tasks: sum(current),
    hours: sum(hours(current)),
    current,
    previous,
    worked: hours(current),
    before: hours(previous),
  }
}
function mark(i: number) {
  return (
    <span className="mark" style={{ background: colors[i % colors.length] }} />
  )
}
export default function Report() {
  const [compact, resize] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 57rem)")
    const onSize = () => resize(mq.matches)
    onSize()
    mq.addEventListener("change", onSize)
    return () => mq.removeEventListener("change", onSize)
  }, [])
  const [extra, update] = useState<string[]>([]),
    [period, range] = useState("14"),
    [project, pick] = useState(""),
    [modal, show] = useState(""),
    [error, invalid] = useState(""),
    [view, go] = useState(0),
    [metric, measure] = useState("0")
  useEffect(() => {
    try {
      update(JSON.parse(localStorage.getItem("potok") || "[]"))
    } catch {}
  }, [])
  const names = [...base, ...extra],
    days = Number(period)
  const data = names
    .map((n, i) => aggregate(n, i, days))
    .filter((x) => !project || x.name === project)
  const totals = [
    sum(data.map((x) => x.tasks)),
    sum(data.map((x) => x.hours)),
    sum(data.map((x) => x.people)),
  ]
  const prev = [
    sum(data.map((x) => sum(x.previous))),
    sum(data.map((x) => sum(x.before))),
  ]
  const dates = Array.from({ length: days }, (_, i) => calendar(i - days + 1))
  const values = (key: "current" | "previous" | "worked" | "before") =>
    dates.map((_, j) => sum(data.map((x) => x[key][j])))
  const csv = [
    "Проект;Задачи;Часы;Участники;Начало;Конец",
    ...data.map((x) =>
      [
        '"' + x.name.replaceAll('"', '""') + '"',
        x.tasks,
        x.hours,
        x.people,
        dates[0] + ".2026",
        dates.at(-1) + ".2026",
      ].join(";"),
    ),
  ].join("\r\n")
  function navigate(i: number) {
    go(i)
    const toggle = document.querySelector<HTMLInputElement>("#sidebar-open")
    if (toggle?.checked) toggle.click()
    document.querySelector("main")?.scrollTo(0, 0)
  }
  function select(name: string) {
    pick(name)
    navigate(0)
  }
  return (
    <SidebarProvider className="h-svh">
      <Sidebar>
        <SidebarHeader>
          <a href="#overview" className="brand" onClick={() => select("")}>
            <span>
              <Layers />
            </span>
            Поток
          </a>
        </SidebarHeader>
        <SidebarContent>
          <p className="caption">Рабочая область</p>
          <SidebarMenu>
            {navigation.map(({ label, Icon }, i) => (
              <SidebarMenuItem key={label}>
                <SidebarMenuButton
                  icon={<Icon />}
                  isActive={view === i}
                  onClick={() => navigate(i)}
                >
                  {label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          <div className="caption">
            Мои проекты{" "}
            <Button
              size="icon"
              variant="ghost"
              aria-label="Добавить проект"
              onClick={() => show("new")}
            >
              <Plus />
            </Button>
          </div>
          <SidebarMenu>
            {names.map((name, i) => (
              <SidebarMenuItem key={name}>
                <SidebarMenuButton
                  icon={mark(i)}
                  isActive={name === project}
                  onClick={() => select(name)}
                >
                  {name}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenuButton icon={<CircleHelp />} onClick={() => show("help")}>
            Как читать отчёт
          </SidebarMenuButton>
          <div className="account">
            <b>Д</b>
            <div>
              Демо-профиль<small>Локальные данные</small>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset id="overview">
        <header>
          <SidebarTrigger
            labels={{ collapse: "Свернуть меню", open: "Открыть меню" }}
          />
          <span>Аналитика</span>
          <ChevronRight />
          {navigation[view].label}
          <Button asChild variant="outline">
            <a
              download="potok.csv"
              href={
                "data:text/csv;charset=utf-8," +
                encodeURIComponent("\ufeff" + csv)
              }
            >
              <Download />
              Экспорт CSV
            </a>
          </Button>
        </header>
        <div className="desk">
          <div className="heading">
            <div>
              <h1>{["Обзор работы", "Динамика", "Проекты"][view]}</h1>
              <p>
                {dates[0]} — {dates.at(-1)}.2026 · Демо
              </p>
            </div>
            <div className="filters">
              <Select
                aria-label="Проект"
                value={project || "all"}
                onValueChange={(v) => pick(v === "all" ? "" : v)}
              >
                <SelectOption value="all">Все проекты</SelectOption>
                {names.map((n) => (
                  <SelectOption key={n} value={n}>
                    {n}
                  </SelectOption>
                ))}
              </Select>
              <Select aria-label="Период" value={period} onValueChange={range}>
                {["7", "14", "30"].map((v) => (
                  <SelectOption key={v} value={v}>
                    <CalendarRange />
                    {v} дней
                  </SelectOption>
                ))}
              </Select>
            </div>
          </div>
          {view !== 2 && (
            <>
              <section className="stats">
                {headings.map((label, i) => {
                  const Icon = icons[i],
                    delta = prev[i]
                      ? Math.round((100 * (totals[i] - prev[i])) / prev[i])
                      : 0
                  return (
                    <article key={label}>
                      <div>
                        <span>
                          <Icon />
                        </span>
                        {label}
                      </div>
                      <strong>{format(totals[i])}</strong>
                      {prev[i] ? (
                        <small
                          className={delta < 0 ? "negative" : "positive"}
                          title="Изменение к предыдущему периоду"
                        >
                          {delta < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                          {Math.abs(delta)}%
                        </small>
                      ) : (
                        <small>
                          {i === 2
                            ? data.length === 1
                              ? "1 команда"
                              : data.length + " команд"
                            : "Нет данных"}
                        </small>
                      )}
                    </article>
                  )
                })}
              </section>
              <section className="panel trend">
                <div className="title">
                  <h2>Активность команды</h2>
                  <Select
                    aria-label="Показатель"
                    value={metric}
                    onValueChange={measure}
                  >
                    <SelectOption value="0">Задачи</SelectOption>
                    <SelectOption value="1">Часы</SelectOption>
                  </Select>
                </div>
                {totals[0] ? (
                  <Chart
                    type="area"
                    title={headings[Number(metric)]}
                    categoryHeader="Дата"
                    curve="smooth"
                    showDots={false}
                    width={compact ? 370 : 860}
                    height={compact ? 192 : view === 1 ? 310 : 217}
                    duration={350}
                    categories={dates}
                    series={[
                      {
                        name: "Текущий период",
                        values: values(metric === "0" ? "current" : "worked"),
                        color: "#4263f4",
                      },
                      {
                        name: "Предыдущий период",
                        values: values(metric === "0" ? "previous" : "before"),
                        color: "#adb9dc",
                      },
                    ]}
                  />
                ) : (
                  <p className="empty">
                    В этом проекте пока нет завершённых задач.
                  </p>
                )}
              </section>
            </>
          )}
          {view !== 1 && (
            <section className="panel records">
              <div className="title">
                <h2>
                  Проекты <small>{data.length}</small>
                </h2>
                <Button onClick={() => show("new")}>
                  <Plus />
                  Новый проект
                </Button>
              </div>
              <DataTable
                key={project + period}
                searchable
                getRowId={(p) => p.name}
                data={data}
                columns={[
                  {
                    id: "name",
                    header: "Проект",
                    accessor: (p) => p.name,
                    cell: (p) => (
                      <Button
                        variant="link"
                        className="project"
                        onClick={() => select(p.name)}
                      >
                        {mark(p.i)}
                        {p.name}
                      </Button>
                    ),
                  },
                  {
                    id: "tasks",
                    header: "Задачи",
                    accessor: (p) => p.tasks,
                    numeric: true,
                    sortable: true,
                  },
                  {
                    id: "hours",
                    header: "Часы",
                    accessor: (p) => p.hours,
                    numeric: true,
                    sortable: true,
                  },
                  {
                    id: "people",
                    header: "Участники",
                    accessor: (p) => p.people,
                    numeric: true,
                    sortable: true,
                  },
                ]}
                noMatchState="Проекты не найдены"
                emptyState="Нет проектов"
                labels={{
                  table: "Проекты",
                  search: "Поиск",
                  searchPlaceholder: "Поиск по проектам",
                  scrollLeft: "Влево",
                  scrollRight: "Вправо",
                  loading: "Загрузка…",
                }}
              />
            </section>
          )}
        </div>
      </SidebarInset>
      <Dialog
        open={!!modal}
        onOpenChange={(v) => {
          if (!v) {
            show("")
            invalid("")
          }
        }}
      >
        <DialogContent>
          <DialogTitle>
            {modal === "new" ? "Новый проект" : "Как читать отчёт"}
          </DialogTitle>
          <DialogDescription>
            {modal === "new"
              ? "Название сохранится в этом браузере. Новый проект начнёт с нулевых показателей."
              : "Данные за декабрь 2026 года демонстрационные. График сравнивает выбранный период с предшествующим отрезком той же длины. У каждой команды свой состав. Поиск по таблице скрывает строки, а фильтры над отчётом меняют все показатели и выгрузку."}
          </DialogDescription>
          {modal === "new" && (
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                const n = String(
                  new FormData(e.currentTarget).get("name"),
                ).trim()
                if (!/^[\p{L}\d].+/u.test(n) || n.toLowerCase() === "all")
                  return invalid(
                    "Начните с буквы или цифры и укажите уникальное название из двух и более знаков.",
                  )
                if (names.some((v) => v.toLowerCase() === n.toLowerCase()))
                  return invalid("Такой проект уже есть.")
                const next = [...extra, n]
                localStorage.setItem("potok", JSON.stringify(next))
                update(next)
                invalid("")
                show("")
                select(n)
              }}
            >
              <Field>
                <FieldLabel htmlFor="name">Название проекта</FieldLabel>
                <Input required id="name" name="name" maxLength={32} />
              </Field>
              {error && <p role="alert">{error}</p>}
              <Button type="submit">Создать</Button>
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  )
}
