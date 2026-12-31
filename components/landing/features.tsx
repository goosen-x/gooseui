import { ArrowRight, CodeXml, Keyboard, Layers } from "lucide-react"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { Link } from "@/i18n/navigation"
import { FeatureList } from "@/registry/gooseui/blocks/features/feature-list"
import s from "./home.module.css"

export function Agents({ ru }: { ru: boolean }) {
  const prompt = ru
    ? "Изучи https://gooseui.pro/gooseui.md и собери блок записи на занятие с Booking Calendar из GooseUI. Покажи свободные даты, время и подтверждение выбора. Используй демоданные. Проверь выбор с клавиатуры и на телефоне."
    : "Read https://gooseui.pro/gooseui.md and build a class booking section with GooseUI Booking Calendar. Show available dates, times and a confirmation. Use demo data. Verify keyboard and mobile interaction."
  return (
    <section className={s.section} id="agents">
      <div className={s.split}>
        <div className={s.heading}>
          <p className={s.kicker}>Skill + MCP</p>
          <h2>
            {ru ? "Дайте задачу ИИ-агенту" : "Give your coding agent a task"}
          </h2>
          <p>
            {ru
              ? "Скопируйте задание в чат с агентом. Навык GooseUI объясняет, как собрать страницу и проверить её. Через MCP агент может найти компонент в каталоге и получить исходный код."
              : "Paste a brief into your agent’s chat. The GooseUI skill explains how to build and test a page. With MCP, the agent can search the catalog and read component source code."}
          </p>
          <Link className={s.link} href="/docs/installation#build-site">
            {ru ? "Подключить Skill и MCP" : "Set up the skill and MCP"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
        <div className={s.prompt}>
          <AgentPrompt prompt={prompt} />
          <Link href="/docs/components/booking-calendar" className={s.link}>
            {ru ? "Посмотреть пример записи" : "See the booking example"}
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Features({ ru }: { ru: boolean }) {
  const items = [
    {
      id: "source",
      icon: CodeXml,
      title: ru ? "Исходники в проекте" : "Source in your project",
      description: ru
        ? "shadcn CLI добавляет файлы компонента в ваш репозиторий. Меняйте разметку, стили и поведение вместе с остальным кодом."
        : "The shadcn CLI adds component files to your repository. Edit markup, styles and behavior alongside your own code.",
    },
    {
      id: "native",
      icon: Layers,
      title: ru ? "Меньше JavaScript" : "Less JavaScript",
      description: ru
        ? "Например, вопросы ниже раскрывает сам браузер через HTML-элемент details. Для этого не нужно загружать отдельный скрипт."
        : "The FAQ below uses the native HTML details element. Your browser opens and closes answers without a separate script.",
    },
    {
      id: "keyboard",
      icon: Keyboard,
      title: ru ? "Управление с клавиатуры" : "Keyboard controls",
      description: ru
        ? "Попробуйте перейти к слайдеру клавишей Tab и сдвинуть разделитель стрелками. Так же можно переключать вкладки в примерах."
        : "Tab to the comparison slider and use the arrow keys to move the divider. You can switch between demo tabs the same way.",
    },
  ]
  return (
    <section className={s.section}>
      <div className={s.sectionTop}>
        <h2>{ru ? "Почему GooseUI" : "Why GooseUI"}</h2>
        <Link className={s.link} href="/docs/installation#browser-support">
          {ru ? "Поддержка браузеров" : "Browser support"}
          <ArrowRight aria-hidden />
        </Link>
      </div>
      <FeatureList title={null} items={items} />
    </section>
  )
}
