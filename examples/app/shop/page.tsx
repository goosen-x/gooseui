"use client"
import { useEffect, useState } from "react"
import {
  ArrowDownRight,
  ArrowUpRight,
  Globe,
  Plus,
  Minus,
  ShoppingBag,
  Trash2,
  Download,
} from "lucide-react"
import { Searchbar } from "@/components/ui/searchbar"
import { OptionPicker } from "@/components/ui/option-picker"
import { Select, SelectOption } from "@/components/ui/select"
import { ScrollToTopPill } from "@/components/ui/scroll-to-top"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { DetailsAccordion } from "@/components/ui/details-accordion"

const beans = [
  {
    name: "Бразилия Серрадо",
    notes: "Фундук, молочный шоколад, карамель",
    price: 890,
    roast: "Эспрессо",
    process: "Натуральная",
  },
  {
    name: "Эфиопия Гуджи",
    notes: "Жасмин, персик, бергамот",
    price: 1190,
    roast: "Фильтр",
    process: "Мытая",
  },
  {
    name: "Колумбия Уила",
    notes: "Вишня, тростниковый сахар, какао",
    price: 990,
    roast: "Эспрессо",
    process: "Мытая",
  },
  {
    name: "Кения Ньери",
    notes: "Чёрная смородина, грейпфрут, мёд",
    price: 1350,
    roast: "Фильтр",
    process: "Мытая",
  },
  {
    name: "Гватемала Уэуэ",
    notes: "Миндаль, красное яблоко, нуга",
    price: 1090,
    roast: "Эспрессо",
    process: "Мытая",
  },
  {
    name: "Руанда Ньямашеке",
    notes: "Малина, слива, красный чай",
    price: 1250,
    roast: "Фильтр",
    process: "Натуральная",
  },
].map((p, id) => ({ ...p, id }))
type Line = { id: number; weight: string; qty: number }
const price = (id: number, weight: string) =>
  beans[id].price * (weight === "500" ? 2 : 1)
const rub = (n: number) => n.toLocaleString("ru-RU") + " ₽"
const options = (a: string[]) => a.map((value) => ({ value, label: value }))
function Pack({ id }: { id: number }) {
  return (
    <span
      aria-hidden
      className="pack"
      style={{
        backgroundPosition: (id % 3) * 50 + "% " + (id < 3 ? 0 : 100) + "%",
      }}
    />
  )
}
export default function Store() {
  const [category, filter] = useState("Весь кофе"),
    [sort, order] = useState("По умолчанию"),
    [id, pick] = useState<number | null>(null),
    [weight, weigh] = useState("250"),
    [lines, set] = useState<Line[]>([]),
    [bag, show] = useState(false),
    [ready, init] = useState(false)
  useEffect(() => {
    try {
      set(JSON.parse(localStorage.getItem("takt-cart") || "[]"))
    } catch {}
    init(true)
  }, [])
  useEffect(() => {
    if (ready) localStorage.setItem("takt-cart", JSON.stringify(lines))
  }, [ready, lines])
  const chosen = id === null ? null : beans[id]
  const total = lines.reduce((n, x) => n + x.qty * price(x.id, x.weight), 0)
  const count = lines.reduce((n, x) => n + x.qty, 0)
  const catalog = beans.filter(
    (x) => category === "Весь кофе" || x.roast === category,
  )
  if (sort !== "По умолчанию")
    catalog.sort(
      (a, b) => (a.price - b.price) * (sort === "Сначала дешевле" ? 1 : -1),
    )
  function inspect(n: number) {
    weigh("250")
    pick(n)
  }
  function change(i: number, qty: number) {
    set(
      lines
        .map((x, j) => (j === i ? { ...x, qty } : x))
        .filter((x) => x.qty > 0),
    )
  }
  function add() {
    if (id === null) return
    const i = lines.findIndex((x) => x.id === id && x.weight === weight)
    if (i < 0) set([...lines, { id, weight, qty: 1 }])
    else change(i, lines[i].qty + 1)
    pick(null)
    show(true)
  }
  const summary = [
    "TAKT — черновик заказа",
    ...lines.map(
      (x) =>
        beans[x.id].name +
        " • " +
        x.weight +
        " г × " +
        x.qty +
        " — " +
        rub(price(x.id, x.weight) * x.qty),
    ),
    "Итого " + rub(total),
  ].join("\n")
  return (
    <>
      <header className="row shell" id="top">
        <a href="#top" className="word">
          <Globe />
          TAKT
        </a>
        <nav>
          <a href="#catalog">Каталог</a>
          <a href="#roast">Об обжарке</a>
          <a href="#delivery">Доставка</a>
        </nav>
        <Searchbar
          className="search"
          aria-label="Поиск кофе"
          placeholder="Найти кофе"
          fetcher={async (q) =>
            beans.filter((p) =>
              (p.name + " " + p.notes).toLowerCase().includes(q.toLowerCase()),
            )
          }
          getItemLabel={(p) => p.name}
          onSelect={(p) => inspect(p.id)}
          labels={{
            loading: "Ищем…",
            empty: "Нет совпадений",
            error: "Повторите поиск",
          }}
        />
        <Sheet open={bag} onOpenChange={show}>
          <SheetTrigger asChild>
            <Button className="cart">
              <ShoppingBag />
              Корзина ({count})
            </Button>
          </SheetTrigger>
          <SheetContent className="basket">
            <SheetTitle>Корзина</SheetTitle>
            <SheetDescription>
              {count
                ? "В зёрнах · стоимость без доставки"
                : "Здесь появятся выбранные пачки кофе."}
            </SheetDescription>
            {lines.map((l, i) => (
              <div className="line" key={l.id + l.weight}>
                <Pack id={l.id} />
                <div>
                  <strong>{beans[l.id].name}</strong>
                  <p>
                    {l.weight} г · {rub(price(l.id, l.weight) * l.qty)}
                  </p>
                  <div className="row">
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Уменьшить"
                      onClick={() => change(i, l.qty - 1)}
                    >
                      <Minus />
                    </Button>
                    {l.qty}
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label="Увеличить"
                      onClick={() => change(i, l.qty + 1)}
                    >
                      <Plus />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Удалить"
                      onClick={() => change(i, 0)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {count > 0 && (
              <>
                <output className="row">
                  Итого <b>{rub(total)}</b>
                </output>
                <Button className="buy" asChild>
                  <a
                    download="takt.txt"
                    href={
                      "data:text/plain;charset=utf-8," +
                      encodeURIComponent(summary)
                    }
                  >
                    Скачать заказ <Download />
                  </a>
                </Button>
                <small>
                  Демомагазин. Заказ останется у вас, без оплаты и отправки
                  продавцу.
                </small>
              </>
            )}
            <Button variant="outline" onClick={() => show(false)}>
              Продолжить покупки
            </Button>
          </SheetContent>
        </Sheet>
      </header>
      <main className="shell">
        <section className="hero">
          <div>
            <p className="micro">
              <i />
              Мастерская обжарки
            </p>
            <h1>
              Кофе свежей
              <br />
              обжарки
            </h1>
            <p>
              Зёрна для эспрессо и фильтра.
              <br />
              Обжариваем под заказ по будням.
            </p>
            <Button asChild className="buy">
              <a href="#catalog">
                Выбрать кофе <ArrowDownRight />
              </a>
            </Button>
          </div>
          <div className="heroimage">
            <img src="/examples/shop/takt.webp" alt="Красная пачка TAKT и кофейные зёрна" />
            <Button onClick={() => inspect(0)} className="tag">
              Бразилия Серрадо <ArrowUpRight />
            </Button>
          </div>
        </section>
        <section id="catalog">
          <div className="bar row">
            <h2>Каталог</h2>
            <OptionPicker
              aria-label="Обжарка"
              options={options(["Весь кофе", "Эспрессо", "Фильтр"])}
              value={category}
              onValueChange={filter}
            />
            <Select aria-label="Сортировка" value={sort} onValueChange={order}>
              {["По умолчанию", "Сначала дешевле", "Сначала дороже"].map(
                (v) => (
                  <SelectOption key={v} value={v}>
                    {v}
                  </SelectOption>
                ),
              )}
            </Select>
          </div>
          <p className="results" role="status" aria-atomic="true">
            {catalog.length < beans.length &&
              "Показано " + catalog.length + " из " + beans.length + " сортов"}
          </p>
          <div className="products">
            {catalog.map((p) => (
              <article key={p.id}>
                <Button
                  className="product"
                  variant="ghost"
                  aria-haspopup="dialog"
                  aria-label={`Выбрать вес — ${p.name}`}
                  onClick={() => inspect(p.id)}
                >
                  <Pack id={p.id} />
                  <span className="kind">{p.roast}</span>
                  <span className="row">
                    {p.name}
                    <ArrowUpRight aria-hidden="true" />
                  </span>
                </Button>
                <p>{p.notes}</p>
                <strong>
                  {rub(p.price)} <small>/ 250 г</small>
                </strong>
              </article>
            ))}
          </div>
        </section>
        <section id="roast">
          <h2>
            От зерна
            <br />
            до чашки
          </h2>
          <div>
            <p>
              Для фильтра обжариваем светлее, чтобы в чашке было больше
              фруктовых нот. Для эспрессо продлеваем обжарку, чтобы подчеркнуть
              сладость и плотность.
            </p>
            <div id="delivery">
              <DetailsAccordion
                items={[
                  {
                    title: "Когда отправляется заказ?",
                    content:
                      "В демомагазине можно собрать заказ и скачать список. Доставка и приём оплаты пока не подключены.",
                  },
                  {
                    title: "Как выбрать кофе для молока?",
                    content:
                      "Попробуйте Бразилию Серрадо. Её шоколадные и ореховые ноты хорошо чувствуются в капучино.",
                  },
                  {
                    title: "Как хранить открытую пачку?",
                    content:
                      "Закройте зип-замок и уберите пачку в сухой шкаф подальше от плиты и солнца.",
                  },
                ]}
              />
            </div>
          </div>
        </section>
      </main>
      <Dialog
        open={!!chosen}
        onOpenChange={(v) => {
          if (!v) pick(null)
        }}
      >
        <DialogContent className="choice">
          {chosen && (
            <>
              <Pack id={chosen.id} />
              <DialogTitle>{chosen.name}</DialogTitle>
              <DialogDescription>
                {chosen.notes}
                <br />
                {chosen.roast} · {chosen.process} обработка
              </DialogDescription>
              <OptionPicker
                aria-label="Вес"
                options={["250", "500"].map((value) => ({
                  value,
                  label: value + " г",
                }))}
                value={weight}
                onValueChange={weigh}
              />
              <Button className="buy" onClick={add}>
                В корзину · {rub(price(chosen.id, weight))} <Plus />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
      <footer className="row shell">
        <a className="word" href="#top">
          <Globe />
          TAKT
        </a>
        <span className="hidden sm:inline">Демомагазин</span>
      </footer>
      <ScrollToTopPill label="Наверх" href="#top" />
    </>
  )
}
