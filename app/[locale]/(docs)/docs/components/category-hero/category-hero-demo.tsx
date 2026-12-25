import {
  Camera,
  CookingPot,
  Hammer,
  Languages,
  Leaf,
  Music,
  Palette,
  Pencil,
} from "lucide-react"
import { Decoration3D } from "@/registry/gooseui/ui/3d-decorations"
import { CategoryHero } from "@/registry/gooseui/ui/category-hero"

const icons = [
  Palette,
  Pencil,
  Camera,
  Music,
  CookingPot,
  Languages,
  Leaf,
  Hammer,
]
const topics = [
  {
    id: "all",
    label: ["All", "Все"],
    count: 34,
    shape: "spiral",
    color: "#FFBE00",
    title: ["All courses", "Все курсы"],
    description: [
      "34 short courses for evenings and weekends. Each one ends with a finished piece of your own.",
      "34 коротких курса на вечер и выходные. В конце каждого у вас остаётся готовая работа.",
    ],
  },
  {
    id: "drawing",
    label: ["Drawing", "Рисование"],
    count: 3,
    shape: "trefoil",
    color: "#C9B6FF",
    title: ["Drawing and sketching", "Рисование и скетчинг"],
    description: [
      "Start with a pencil and simple shapes, finish with a city sketch in ink.",
      "Начните с карандаша и простых форм, закончите городским скетчем тушью.",
    ],
  },
  {
    id: "photography",
    label: ["Photography", "Фотография"],
    count: 8,
    shape: "wave",
    color: "#9ADCFF",
    title: ["Photography", "Фотография"],
    description: [
      "Light, framing and editing. Any camera will do, the one in your phone too.",
      "Свет, кадр и обработка. Подойдёт любая камера, в том числе в телефоне.",
    ],
  },
  {
    id: "music",
    label: ["Music", "Музыка"],
    count: 5,
    shape: "links",
    color: "#FFB0CF",
    title: ["Music and sound", "Музыка и звук"],
    description: [
      "Learn five chords, record a melody and mix your first track at home.",
      "Выучите пять аккордов, запишите мелодию и сведите первый трек дома.",
    ],
  },
  {
    id: "cooking",
    label: ["Cooking", "Кулинария"],
    count: 5,
    shape: "star",
    color: "#FFBE00",
    title: ["Cooking at home", "Домашняя кухня"],
    description: [
      "Bread, soups and dinners in half an hour from what is already in the fridge.",
      "Хлеб, супы и ужины за полчаса из того, что уже есть в холодильнике.",
    ],
  },
  {
    id: "languages",
    label: ["Languages", "Языки"],
    count: 5,
    shape: "knot",
    color: "#9CE6C3",
    title: ["Languages for travel", "Языки для поездок"],
    description: [
      "Order a coffee, ask the way and keep a short conversation going.",
      "Закажите кофе, спросите дорогу и поддержите короткий разговор.",
    ],
  },
  {
    id: "garden",
    label: ["Garden", "Сад"],
    count: 5,
    shape: "infinity",
    color: "#FF9E7D",
    title: ["Garden and plants", "Сад и растения"],
    description: [
      "Herbs on a windowsill, a balcony in bloom and a calendar for the whole year.",
      "Зелень на подоконнике, цветущий балкон и календарь работ на весь год.",
    ],
  },
  {
    id: "crafts",
    label: ["Crafts", "Ремёсла"],
    count: 3,
    shape: "curl",
    color: "#CBE56B",
    title: ["Crafts and repairs", "Ремёсла и ремонт"],
    description: [
      "Sew on a pocket, fix a chair and build a shelf that stays level.",
      "Пришейте карман, почините стул и соберите ровную полку.",
    ],
  },
] as const

function Pattern({ offset }: { offset: number }) {
  return (
    <div className="grid h-full grid-cols-6 place-items-center gap-6 sm:grid-cols-10">
      {Array.from({ length: 60 }, (_, i) => {
        const Icon = icons[(i * 3 + offset) % icons.length]
        return (
          <Icon
            key={i}
            size="1.625rem"
            strokeWidth={1.5}
            style={{ transform: i % 2 ? "rotate(15deg)" : "rotate(-15deg)" }}
          />
        )
      })}
    </div>
  )
}

export function CategoryHeroDemo({ ru = false }: { ru?: boolean }) {
  const language = ru ? 1 : 0
  return (
    <CategoryHero
      label={ru ? "Разделы курсов" : "Course categories"}
      items={topics.map((item, index) => ({
        id: item.id,
        label: item.label[language],
        count: item.count,
        title: item.title[language],
        description: item.description[language],
        color: item.color,
        ink: "#111111",
        align: index === 0 ? "top" : "center",
        art: <Decoration3D shape={item.shape} loading="eager" />,
        pattern: <Pattern offset={index} />,
      }))}
    />
  )
}
