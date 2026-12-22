import {
  Brain,
  Clock,
  Compass,
  Dna,
  Heart,
  Target,
  Wallet,
  Waves,
} from "lucide-react"
import { Decoration3D } from "@/registry/gooseui/ui/3d-decorations"
import { CategoryHero } from "@/registry/gooseui/ui/category-hero"

const icons = [Compass, Dna, Waves, Heart, Target, Brain, Clock, Wallet]
const topics = [
  {
    id: "all",
    label: ["All", "Все"],
    count: 34,
    shape: "spiral",
    color: "#FFBE00",
    title: ["All tests", "Все тесты"],
    description: [
      "Explore 34 tests on personality, emotions, work and money. Each includes a chart and practical advice.",
      "34 теста о личности, эмоциях, отношениях, работе и деньгах. Каждый заканчивается разбором с диаграммой и советами.",
    ],
  },
  {
    id: "personality",
    label: ["Personality", "Личность"],
    count: 3,
    shape: "trefoil",
    color: "#C9B6FF",
    title: ["Personality and character", "Личность и характер"],
    description: [
      "See how temperament, introversion and extraversion shape everyday decisions.",
      "Узнайте, как темперамент и черты личности влияют на повседневные решения.",
    ],
  },
  {
    id: "emotions",
    label: ["Emotions", "Эмоции"],
    count: 8,
    shape: "wave",
    color: "#9ADCFF",
    title: ["Emotions and stress", "Эмоции и стресс"],
    description: [
      "Check your stress level and learn how you recover after a difficult day.",
      "Оцените уровень стресса и узнайте, что помогает вам восстановиться после трудного дня.",
    ],
  },
  {
    id: "relationships",
    label: ["Relationships", "Отношения"],
    count: 5,
    shape: "links",
    color: "#FFB0CF",
    title: ["Relationships", "Отношения и общение"],
    description: [
      "Discover how you form attachments, express affection and handle disagreements.",
      "Разберитесь, как вы сближаетесь с людьми, выражаете чувства и решаете конфликты.",
    ],
  },
  {
    id: "career",
    label: ["Career", "Карьера"],
    count: 5,
    shape: "star",
    color: "#FFBE00",
    title: ["Career and work", "Карьера и работа"],
    description: [
      "Explore what motivates you at work and how you lead a team.",
      "Что вас мотивирует в работе и как вы принимаете решения в команде?",
    ],
  },
  {
    id: "thinking",
    label: ["Thinking", "Мышление"],
    count: 5,
    shape: "knot",
    color: "#9CE6C3",
    title: ["Thinking and learning", "Мышление и обучение"],
    description: [
      "Explore how you learn new skills, remember information and make choices.",
      "Узнайте, как вы учитесь, запоминаете новое и выбираете между несколькими вариантами.",
    ],
  },
  {
    id: "habits",
    label: ["Habits", "Привычки"],
    count: 5,
    shape: "infinity",
    color: "#FF9E7D",
    title: ["Productivity and habits", "Продуктивность и привычки"],
    description: [
      "Find your most productive hours and see where your time and energy go.",
      "Определите свой хронотип и узнайте, куда уходят время и силы в течение дня.",
    ],
  },
  {
    id: "finance",
    label: ["Finance", "Финансы"],
    count: 3,
    shape: "curl",
    color: "#CBE56B",
    title: ["Money and finance", "Деньги и финансы"],
    description: [
      "Check your financial knowledge, attitude to risk and emergency savings.",
      "Оцените свою финансовую грамотность, отношение к риску и размер подушки безопасности.",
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
      label={ru ? "Разделы тестов" : "Test categories"}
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
