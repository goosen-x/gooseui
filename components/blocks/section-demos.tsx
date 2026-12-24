"use client"

import { Clock, FileText, Palette, ShieldCheck, UsersRound } from "lucide-react"
import { useLocale } from "next-intl"
import type { ReactNode } from "react"
import { ContactForm } from "@/registry/gooseui/blocks/contacts/contact-form"
import { Locations } from "@/registry/gooseui/blocks/contacts/locations"
import { FaqSplit } from "@/registry/gooseui/blocks/content/faq-split"
import { KeyNumbers } from "@/registry/gooseui/blocks/content/key-numbers"
import { PhotoGallery } from "@/registry/gooseui/blocks/content/photo-gallery"
import { Steps } from "@/registry/gooseui/blocks/content/steps"
import { Story } from "@/registry/gooseui/blocks/content/story"
import { FeatureBento } from "@/registry/gooseui/blocks/features/feature-bento"
import { FeatureList } from "@/registry/gooseui/blocks/features/feature-list"
import { HeroCentered } from "@/registry/gooseui/blocks/hero/hero-centered"
import { HeroCover } from "@/registry/gooseui/blocks/hero/hero-cover"
import { CallToAction } from "@/registry/gooseui/blocks/marketing/call-to-action"
import { LogoRow } from "@/registry/gooseui/blocks/marketing/logo-row"
import { Plans } from "@/registry/gooseui/blocks/prices/plans"
import { PriceList } from "@/registry/gooseui/blocks/prices/price-list"
import { ReviewsGrid } from "@/registry/gooseui/blocks/reviews/reviews-grid"
import { TeamGrid } from "@/registry/gooseui/blocks/team/team-grid"

const useRu = () => useLocale() === "ru"
function Frame({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-6xl px-5 py-12">{children}</div>
}
const coffee = (name: string, alt: string) => ({
  src: `/blocks/presets/coffee/${name}.webp`,
  alt,
})

export function HeroCoverDemo() {
  if (!useRu()) return <HeroCover />
  return (
    <HeroCover
      title="Кофе своей обжарки"
      description="Эспрессо, фильтр и свежая выпечка с восьми утра."
      image={coffee("cover", "Эспрессо льётся в белую чашку")}
      action={{ label: "Открыть меню", href: "#menu" }}
      secondary={{ label: "Адреса", href: "#locations" }}
    />
  )
}

export function PriceListDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <PriceList
          title="Кофейное меню"
          tabsLabel="Разделы меню"
          groups={[
            {
              id: "milk",
              title: "С молоком",
              items: [
                {
                  id: "cappuccino",
                  name: "Капучино",
                  prices: [
                    { label: "250 мл", value: "260 ₽" },
                    { label: "350 мл", value: "310 ₽" },
                  ],
                },
                {
                  id: "flat",
                  name: "Флэт уайт",
                  description: "Двойной эспрессо и тонкий слой молока",
                  prices: [{ label: "200 мл", value: "290 ₽" }],
                },
                {
                  id: "raf",
                  name: "Ванильный раф",
                  tag: "Новинка",
                  prices: [{ label: "300 мл", value: "340 ₽" }],
                },
              ],
            },
            {
              id: "filter",
              title: "Фильтр",
              note: "Какие зёрна открыты сегодня, подскажет бариста.",
              items: [
                {
                  id: "v60",
                  name: "Воронка V60",
                  description: "Варим вручную, около четырёх минут",
                  prices: [{ label: "300 мл", value: "340 ₽" }],
                },
                {
                  id: "batch",
                  name: "Фильтр-кофе",
                  prices: [{ label: "250 мл", value: "220 ₽" }],
                },
              ],
            },
          ]}
        />
      ) : (
        <PriceList />
      )}
    </Frame>
  )
}

export function TeamGridDemo() {
  const ru = useRu()
  const action = { label: "Записаться", href: "#contacts" }
  return (
    <Frame>
      {ru ? (
        <TeamGrid
          title="Наши врачи"
          people={[
            {
              id: "anna",
              name: "Анна Соколова",
              role: "Терапевт",
              description: "Лечит кариес и каналы, восстанавливает сколы.",
              action,
            },
            {
              id: "mark",
              name: "Михаил Левин",
              role: "Хирург",
              description: "Удаляет зубы и ставит импланты.",
              action,
            },
            {
              id: "lena",
              name: "Дарья Орлова",
              role: "Ортодонт",
              description: "Исправляет прикус брекетами и капами.",
              action,
            },
          ]}
        />
      ) : (
        <TeamGrid />
      )}
    </Frame>
  )
}

export function LocationsDemo() {
  const ru = useRu()
  const shared = {
    timeZone: "Europe/Moscow",
    mapHref: "https://yandex.ru/maps/213/moscow/",
    phone: { label: "+7 (000) 000-00-00", href: "tel:+70000000000" },
  }
  return (
    <Frame>
      {ru ? (
        <Locations
          title="Где нас найти"
          labels={{
            openUntil: "Открыто до {time}",
            opensAt: "Закрыто, откроется {day} в {time}",
            closed: "Закрыто",
            allDay: "Круглосуточно",
            route: "Маршрут",
            weekdays: ["пн", "вт", "ср", "чт", "пт", "сб", "вс"],
          }}
          places={[
            {
              ...shared,
              id: "center",
              name: "В центре",
              address: "Москва, Примерная улица, 12",
              hours: [
                { days: [1, 2, 3, 4, 5], open: "08:00", close: "22:00" },
                { days: [6, 7], open: "09:00", close: "23:00" },
              ],
            },
            {
              ...shared,
              id: "park",
              name: "У парка",
              address: "Москва, Садовый переулок, 4",
              note: "Вход со двора.",
              hours: [
                {
                  days: [1, 2, 3, 4, 5, 6, 7],
                  open: "10:00",
                  close: "20:00",
                },
              ],
            },
          ]}
        />
      ) : (
        <Locations />
      )}
    </Frame>
  )
}

export function StoryDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <Story
          title="Обжариваем дважды в неделю"
          paragraphs={[
            "Зелёное зерно покупаем небольшими партиями. Жарим по вторникам и пятницам, потом даём кофе отдохнуть несколько дней.",
            "Дата обжарки стоит на каждой пачке.",
          ]}
          points={["Зёрна для эспрессо и фильтра", "Помол под вашу кофеварку"]}
          image={coffee("beans", "Обжаренные кофейные зёрна")}
        />
      ) : (
        <Story />
      )}
    </Frame>
  )
}

export function PhotoGalleryDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <PhotoGallery
          title="Внутри"
          photos={[
            coffee("cup", "Капучино с печеньем на столе у окна"),
            coffee("machine", "Эспрессо льётся в белую чашку"),
            coffee("cake", "Круассаны на тёмной тарелке"),
            coffee("filter", "Кофе заваривают через воронку"),
            coffee("latte", "Латте с рисунком на пенке"),
            coffee("room", "Зал кофейни утром"),
          ]}
          labels={{
            open: "Открыть фото",
            previous: "Предыдущее фото",
            next: "Следующее фото",
            counter: "{index} из {count}",
          }}
        />
      ) : (
        <PhotoGallery />
      )}
    </Frame>
  )
}

export function ReviewsGridDemo() {
  const ru = useRu()
  const source = { label: "Пример источника", href: "https://example.com" }
  return (
    <Frame>
      {ru ? (
        <ReviewsGrid
          title="Отзывы"
          ratingLabel="Оценка {value} из {max}"
          reviews={[
            {
              id: "first",
              author: "Имя клиента",
              text: "Короткий отзыв помещается рядом с длинным. Вставьте сюда исходный текст и сохраните слова автора.",
              rating: 5,
              date: "Май 2026",
              source,
            },
            {
              id: "second",
              author: "Имя клиента",
              text: "Пример текста второго отзыва.",
              rating: 4,
              source,
            },
            {
              id: "third",
              author: "Имя клиента",
              text: "Отзыв без оценки тоже подойдёт. Длинные тексты не обрезаются, их можно прочитать целиком без лишних нажатий.",
              source,
            },
          ]}
        />
      ) : (
        <ReviewsGrid />
      )}
    </Frame>
  )
}

export function CallToActionDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <CallToAction
          title="Кофе домой"
          description="Поможем выбрать зёрна и смелем под вашу кофеварку."
          action={{ label: "Выбрать кофейню", href: "#locations" }}
          image={coffee("latte", "Латте с рисунком на пенке")}
        />
      ) : (
        <CallToAction
          image={coffee("latte", "Latte with a pattern on the foam")}
        />
      )}
    </Frame>
  )
}

export function HeroCenteredDemo() {
  if (!useRu()) return <HeroCentered />
  return (
    <HeroCentered
      title="Счета без таблиц"
      description="Создайте счёт, отправьте ссылку и смотрите, когда его оплатят."
      action={{ label: "Начать бесплатно", href: "#start" }}
      secondary={{ label: "Как это работает", href: "#steps" }}
      image={{
        src: "/blocks/presets/app/invoices.webp",
        alt: "Список счетов и статусы оплаты",
      }}
    />
  )
}

export function FeatureListDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <FeatureList
          title="Почему с нами спокойно"
          items={[
            {
              id: "time",
              icon: Clock,
              title: "Приезжаем вовремя",
              description:
                "Вы выбираете окно в два часа. Когда выедем, позвоним.",
            },
            {
              id: "price",
              icon: FileText,
              title: "Цена не меняется",
              description: "Она зависит от числа комнат и известна заранее.",
            },
            {
              id: "safe",
              icon: ShieldCheck,
              title: "Вещи застрахованы",
              description: "Если что-то сломаем, оплатим ремонт или замену.",
            },
          ]}
        />
      ) : (
        <FeatureList />
      )}
    </Frame>
  )
}

export function FeatureBentoDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <FeatureBento
          title="Как проходит занятие"
          items={[
            {
              id: "wheel",
              title: "Два часа за кругом",
              description: "У каждого свой круг, глина и фартук.",
              image: {
                src: "/blocks/presets/pottery/wheel.webp",
                alt: "Руки формуют глину на гончарном круге",
              },
            },
            {
              id: "group",
              icon: UsersRound,
              title: "Шесть человек в группе",
              description: "Мастер успевает подойти к каждому.",
            },
            {
              id: "glaze",
              icon: Palette,
              title: "Свой цвет глазури",
              description: "Выберите его по образцам на стене.",
            },
            {
              id: "ready",
              title: "Готово через две недели",
              description: "Высушим и обожжём изделия, потом позвоним.",
              image: {
                src: "/blocks/presets/pottery/pots.webp",
                alt: "Глиняные горшки и крышки разной формы",
              },
            },
          ]}
        />
      ) : (
        <FeatureBento />
      )}
    </Frame>
  )
}

export function StepsDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <Steps
          title="Как это работает"
          items={[
            {
              id: "ask",
              title: "Оставьте заявку",
              description: "Напишите адрес и число комнат.",
              time: "2 минуты",
            },
            {
              id: "confirm",
              title: "Подтвердите время",
              description: "Перезвоним, договоримся о дне и цене.",
              time: "В тот же день",
            },
            {
              id: "clean",
              title: "Примите работу",
              description:
                "Проверьте уборку вместе с клинером и после этого оплатите.",
              time: "3 часа",
            },
          ]}
        />
      ) : (
        <Steps />
      )}
    </Frame>
  )
}

export function KeyNumbersDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <KeyNumbers
          items={[
            { id: "group", value: "6", label: "человек в группе" },
            { id: "time", value: "2 ч", label: "за гончарным кругом" },
            { id: "ready", value: "14", label: "дней до готовой миски" },
          ]}
        />
      ) : (
        <KeyNumbers />
      )}
    </Frame>
  )
}

export function FaqSplitDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <FaqSplit
          title="Вопросы"
          description="Не нашли ответ? Напишите нам."
          action={{ label: "Задать вопрос", href: "#contacts" }}
          items={[
            {
              question: "Нужно ли быть дома?",
              answer:
                "Только в начале и в конце. Ключи можно оставить консьержу.",
            },
            {
              question: "Вы привозите свои средства?",
              answer: "Да, и средства, и пылесос.",
            },
            {
              question: "Можно перенести уборку?",
              answer: "Да, бесплатно, если предупредить за день.",
            },
          ]}
        />
      ) : (
        <FaqSplit />
      )}
    </Frame>
  )
}

export function LogoRowDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <LogoRow
          title="Наши клиенты"
          items={[
            { id: "north", name: "Северный ветер" },
            { id: "lumen", name: "Люмен" },
            { id: "bereg", name: "Берег" },
            { id: "atlas", name: "Атлас" },
          ]}
        />
      ) : (
        <LogoRow />
      )}
    </Frame>
  )
}

export function PlansDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <Plans
          title="Цены"
          note="Точную цену назовём до выезда."
          items={[
            {
              id: "regular",
              name: "Поддерживающая",
              price: "3 900 ₽",
              unit: "за визит",
              description: "Сохраняет порядок между большими уборками.",
              features: ["Пыль и полы", "Кухня снаружи", "Ванная"],
              action: { label: "Выбрать", href: "#contacts" },
            },
            {
              id: "deep",
              name: "Генеральная",
              price: "8 900 ₽",
              unit: "за визит",
              description: "Каждый угол, раз или два в год.",
              features: [
                "Всё из поддерживающей",
                "Духовка и холодильник внутри",
                "Плитка и швы",
              ],
              badge: "Чаще выбирают",
              featured: true,
              action: { label: "Выбрать", href: "#contacts" },
            },
            {
              id: "move",
              name: "После ремонта",
              price: "12 900 ₽",
              unit: "за визит",
              description: "Убираем строительную пыль и следы краски.",
              features: ["Всё из генеральной", "Окна", "Вынос мусора"],
              action: { label: "Выбрать", href: "#contacts" },
            },
          ]}
        />
      ) : (
        <Plans />
      )}
    </Frame>
  )
}

export function ContactFormDemo() {
  const ru = useRu()
  return (
    <Frame>
      {ru ? (
        <ContactForm
          title="Оставьте заявку"
          description="Перезвоним в течение часа, с девяти до девяти."
          details={[
            {
              id: "phone",
              kind: "phone",
              label: "+7 (000) 000-00-00",
              href: "tel:+70000000000",
            },
            {
              id: "email",
              kind: "email",
              label: "hello@example.com",
              href: "mailto:hello@example.com",
            },
            {
              id: "address",
              kind: "address",
              label: "Москва, Примерная улица, 12",
            },
          ]}
          fields={{ name: "Имя", phone: "Телефон", message: "Комментарий" }}
          submit="Отправить"
          consent="Согласен на обработку персональных данных"
          country="RU"
          locale="ru"
          labels={{
            sending: "Отправляем…",
            sent: "Спасибо, скоро перезвоним.",
            failed: "Заявка не отправилась. Попробуйте ещё раз.",
            demo: "Это демо, заявка никуда не отправляется.",
            checked: "Поля заполнены верно. В демо отправка отключена.",
          }}
          phoneLabels={{
            country: "Страна",
            search: "Найти страну",
            empty: "Страна не найдена",
            incomplete: "Введите номер целиком",
            required: "Введите номер телефона",
          }}
        />
      ) : (
        <ContactForm />
      )}
    </Frame>
  )
}
