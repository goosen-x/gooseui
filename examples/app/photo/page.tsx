"use client"
import { useState } from "react"
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Download,
  MountainSnow,
  Expand,
} from "lucide-react"
import {
  Carousel,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselCounter,
} from "@/components/ui/carousel"
import { MasonryGrid } from "@/components/ui/masonry-grid"
import { ImageViewerDialog } from "@/components/ui/image-viewer"
import { ScrollToTopPill } from "@/components/ui/scroll-to-top"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectOption } from "@/components/ui/select"
import { DetailsAccordion } from "@/components/ui/details-accordion"
const archive = [
  ["clouds.webp", "Выше облаков", "Горы", 1600, 1067],
  ["boat.webp", "На тихой воде", "Вода", 1600, 1067],
  ["hills.webp", "После дождя", "Земля", 1600, 953],
  ["starry-mountains.webp", "Полярная ночь", "Горы", 2400, 1601],
  ["dunes.jpg", "Красная долина", "Земля", 900, 596],
  ["ocean.jpg", "Дыхание океана", "Вода", 900, 600],
  ["mist.webp", "Свет на склоне", "Горы", 1600, 1063],
  ["forest.jpg", "Сквозь кроны", "Земля", 900, 600],
  ["coast.jpg", "К дальнему берегу", "Вода", 900, 600],
  ["firs.webp", "Ледниковая долина", "Горы", 1600, 1067],
] as const
const labels = {
  viewer: "Просмотр",
  instructions:
    "Клавиши плюс и минус меняют масштаб. Стрелки перемещают изображение.",
  zoomIn: "Увеличить",
  zoomOut: "Уменьшить",
  zoomLevel: "Масштаб",
  rotate: "Повернуть",
  fit: "По размеру окна",
  reset: "Сбросить",
  close: "Закрыть",
  error: "Не удалось загрузить фото",
}
export default function Photo() {
  const [category, choose] = useState("Все"),
    [draft, save] = useState("")
  return (
    <main>
      <div className="hero" id="home">
        <header>
          <a href="#home" className="logo">
            <MountainSnow />
            Северный свет
          </a>
          <nav>
            <a href="#series">Снимки</a>
            <a href="#prints">О печати</a>
          </nav>
          <a href="#contact">
            Заказать принт <ArrowUpRight />
          </a>
        </header>
        <h1 className="sr-only">Северный свет. Пейзажная фотография</h1>
        <Carousel
          loop
          aria-label="Избранные снимки"
          aria-roledescription="Карусель"
        >
          {archive.slice(0, 4).map(([src, name, group, w, h], i) => (
            <CarouselItem
              aria-roledescription="Снимок"
              key={src}
              className="scene"
            >
              <img
                src={"/examples/photo/" + src}
                width={w}
                height={h}
                alt={name}
                fetchPriority={i === 0 ? "high" : "auto"}
              />
              <div>
                <p>
                  0{i + 1} &nbsp; / &nbsp; {group}
                </p>
                <h2>{name}</h2>
              </div>
            </CarouselItem>
          ))}
          <CarouselPrevious className="previous" aria-label="Предыдущий кадр">
            <ArrowLeft />
          </CarouselPrevious>
          <CarouselNext className="next" aria-label="Следующий кадр">
            <ArrowRight />
          </CarouselNext>
          <CarouselCounter className="count" />
        </Carousel>
        <a href="#series" className="scroll">
          <ArrowDown />К коллекции
        </a>
      </div>
      <section id="series">
        <div className="bar">
          <h2>Коллекция</h2>
          <div>
            {["Все", "Горы", "Вода", "Земля"].map((g) => (
              <Button
                variant="link"
                key={g}
                aria-pressed={g === category}
                onClick={() => choose(g)}
              >
                {g}
              </Button>
            ))}
          </div>
        </div>
        <MasonryGrid layout="columns" gap="1.5rem" minColumnWidth={320}>
          {archive
            .filter((p) => category === "Все" || p[2] === category)
            .map(([src, name, group, w, h]) => (
              <figure key={src}>
                <ImageViewerDialog labels={labels} src={"/examples/photo/" + src} alt={name}>
                  <Button
                    className="print"
                    aria-label={"Посмотреть " + name}
                    variant="ghost"
                  >
                    <img src={"/examples/photo/" + src} alt={name} width={w} height={h} />
                    <Expand />
                  </Button>
                </ImageViewerDialog>
                <figcaption>
                  {name}
                  <span>{group}</span>
                </figcaption>
              </figure>
            ))}
        </MasonryGrid>
      </section>
      <section id="prints">
        <div>
          <h2>Печать</h2>
          <DetailsAccordion
            items={[
              {
                title: "На какой бумаге печатать?",
                content:
                  "Для мягких пейзажей подойдёт матовая бумага. Для снимков с яркими бликами и глубокими тенями попробуйте полуглянцевую.",
              },
              {
                title: "Как выбрать размер?",
                content:
                  "Наметьте контур на стене малярной лентой и посмотрите с привычного расстояния. В заявке можно указать размер вместе с полями.",
              },
              {
                title: "Где получить оригинал?",
                content:
                  "Здесь собраны примеры фотографий с Unsplash. Ссылки на исходники есть в списке авторов. Для печати потребуется файл в полном разрешении.",
              },
            ]}
          />
          <a href="/examples/photo/credits.txt">
            Источники снимков <ArrowUpRight className="inline size-4" />
          </a>
        </div>
        <div id="contact">
          <h2>Заказать принт</h2>
          <Form
            onChange={() => save("")}
            onSubmit={(e) => {
              e.preventDefault()
              let data = new FormData(e.currentTarget)
              save(
                "Запрос на печать\nСнимок — " +
                  data.get("work") +
                  "\nРазмер — " +
                  data.get("size") +
                  "\nДля связи — " +
                  data.get("email"),
              )
            }}
          >
            <Field>
              <FieldLabel htmlFor="work">Снимок</FieldLabel>
              <Select name="work" id="work" defaultValue={archive[0][1]}>
                {archive.map(([, n]) => (
                  <SelectOption key={n} value={n}>
                    {n}
                  </SelectOption>
                ))}
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="size">Формат</FieldLabel>
              <Select name="size" id="size" defaultValue="30 × 45 см">
                {["30 × 45 см", "40 × 60 см", "60 × 90 см"].map((n) => (
                  <SelectOption key={n} value={n}>
                    {n}
                  </SelectOption>
                ))}
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="email">Электронная почта</FieldLabel>
              <Input
                id="email"
                placeholder="name@example.com"
                type="email"
                name="email"
                required
              />
            </Field>
            <small>
              Демоверсия. Здесь можно подготовить текст заявки без отправки
              данных.
            </small>
            {draft ? (
              <>
                <output>{draft}</output>
                <Button asChild>
                  <a
                    download="print.txt"
                    href={
                      "data:text/plain;charset=utf-8," +
                      encodeURIComponent(draft)
                    }
                  >
                    Скачать заявку <Download />
                  </a>
                </Button>
              </>
            ) : (
              <Button type="submit">
                Подготовить заявку <ArrowUpRight />
              </Button>
            )}
          </Form>
        </div>
      </section>
      <footer>Северный свет</footer>
      <ScrollToTopPill label="Наверх" href="#home" />
    </main>
  )
}
