import { DetailsAccordion } from "@/registry/gooseui/ui/details-accordion"
import s from "./home.module.css"

export function FAQ({ ru }: { ru: boolean }) {
  const questions = ru
    ? [
        [
          "Как установить компонент в проект на React?",
          "Откройте компонент в каталоге и выберите Tailwind или CSS Modules. Скопируйте команду установки и выполните её в проекте с настроенным shadcn/ui. Пример импорта есть на той же странице.",
        ],
        [
          "Подойдёт ли GooseUI для сайта без React?",
          "Да. Если у примера есть вкладка HTML + CSS, скопируйте разметку и стили. Для интерактивных примеров там же есть обычный JavaScript. Сборщик не нужен.",
        ],
        [
          "Чем компонент отличается от блока?",
          "Компонент решает одну задачу, например выбор даты. Блок объединяет элементы в секцию страницы, например тарифы, меню или ответы на вопросы.",
        ],
        [
          "Можно использовать свой дизайн?",
          "Да. Цвета и скругления берутся из CSS-переменных темы. Для отдельных изменений можно править файлы компонента в своём проекте.",
        ],
        [
          "Что уже работает в GooseUI Core?",
          "Прототип проверяет структуру страницы и совместимость блоков, а для тарифов предлагает раскладку по содержанию. Локальный CLI умеет создать и проверить проект, показать каталог, добавить секцию и заменить её макет. Отдельного пакета CLI пока нет.",
        ],
      ]
    : [
        [
          "How do I add a component to a React app?",
          "Choose a component and select Tailwind or CSS Modules. Copy its install command and run it in a project configured for shadcn/ui. The same page shows how to import it.",
        ],
        [
          "Can I use GooseUI without React?",
          "Yes. Where the HTML + CSS tab is available, copy the markup and styles. Interactive examples also include plain JavaScript when needed. No build step is required.",
        ],
        [
          "How is a block different from a component?",
          "A component solves a single problem like choosing a date. A block brings elements together into a page section such as pricing, a menu or an FAQ.",
        ],
        [
          "Can I use my own design?",
          "Yes. Colors and radii come from theme variables. For more specific changes, edit the component files in your own project.",
        ],
        [
          "What can GooseUI Core do today?",
          "The prototype checks page structure and block compatibility and picks a layout for pricing content. The local CLI can create and check projects, list layouts, add sections and replace layouts. A standalone CLI package is still in development.",
        ],
      ]
  return (
    <section id="faq" className={s.section}>
      <div className={s.split}>
        <h2>{ru ? "Частые вопросы" : "Frequently asked questions"}</h2>
        <DetailsAccordion
          variant="framed"
          name="landing-faq"
          items={questions.map(([title, content], i) => ({
            id: "home-" + i,
            title,
            content,
            defaultOpen: i === 0,
          }))}
        />
      </div>
    </section>
  )
}
