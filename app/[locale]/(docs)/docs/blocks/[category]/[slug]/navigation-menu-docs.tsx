import { NavigationMenuDemo } from "@/components/blocks/navigation-menu-demo"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"

const en = {
  intro1:
    "NavigationHeader combines a brand link with plain links and dropdowns. All dropdowns share one popover: move the mouse to the next item and it glides there and takes the new size.",
  brand: "Brand label and home link.",
  navLabel: "Accessible name for the main navigation.",
  items:
    "Top-level links and groups of dropdown links. Give each item a unique id.",
  renderLink:
    "Optional renderer for your router’s links. Pass through the received props.",
  description2:
    "Arrow keys read inherited dir. In RTL, the left arrow moves to the next trigger and the right arrow to the previous one.",
  description3: "Open item value. An empty string closes every panel",
  description4: "Requests the open item in controlled mode",
  openOnHover:
    "Opens and switches panels under a mouse. Clicks, taps and the keyboard work either way",
  description5: "Required unique item key",
  description6:
    "Prevents opening and skips the trigger during arrow navigation",
  description7: "Links or arbitrary panel content",
  description8: "Native link; selecting it closes the panel",
  description9: "Adds aria-current=page and active styling",
  description10: "Every part accepts its native element attributes",
  notes11: [
    "Tab visits ordinary links and buttons. ←/→ and Home/End move between enabled top-level links and disclosure triggers. ↓/↑ open the panel and focus the first/last link.",
    "Escape closes the panel and returns focus to its trigger. Outside clicks, focus leaving the navigation and the mouse leaving the menu also dismiss it.",
    "With reduced motion turned on in the system, panels open and switch without animation.",
    "Give nav a descriptive aria-label. Use a unique value for each item. Set active on the current page's link.",
    "Panels open below the whole navigation, including wrapped rows, and stay within its width. An ancestor with overflow:hidden can clip them. Use Mega Menu for large categories and a responsive accordion.",
  ],
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  asChild:
    "Render a router link through the same styled anchor without nesting links",
  notes: "Behavior and accessibility",
  browserSupport: "Browser Support",
  feature0:
    "Turns the arrow without a separate layer, so the labels next to it stay still. Older browsers flip it at once.",
  featureResize:
    "Keeps an open panel aligned when its container resizes. Older browsers update on window resize.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    intro1:
      "NavigationHeader объединяет название сайта, прямые ссылки и раскрывающиеся разделы. У всех разделов одно окно: переведите курсор на соседний пункт, и оно переедет туда и примет новый размер.",
    brand: "Название сайта и ссылка на главную.",
    navLabel: "Доступное имя основной навигации.",
    items:
      "Прямые ссылки и раскрывающиеся группы. У каждого пункта должен быть уникальный id.",
    renderLink:
      "Необязательная функция для ссылок вашего роутера. Передавайте ей полученные пропсы.",
    description2:
      "Стрелки читают унаследованный dir. В RTL стрелка влево переводит фокус к следующей кнопке, а вправо — к предыдущей.",
    description3: "value открытого пункта. Пустая строка закрывает все панели",
    description4: "Изменение открытого пункта в controlled-режиме",
    openOnHover:
      "Открывает и переключает панели при наведении мыши. Клик, касание и клавиатура работают в любом случае",
    description5: "Обязательный уникальный ключ пункта",
    description6:
      "Запрещает открытие и исключает кнопку из навигации стрелками",
    description7: "Ссылки или произвольное содержимое панели",
    description8: "Настоящая ссылка; при выборе панель закрывается",
    description9: "Добавляет aria-current=page и выделение",
    description10: "Все части принимают свойства своего HTML-элемента",
    notes11: [
      "Tab посещает обычные ссылки и кнопки. ←/→, Home/End перемещают фокус между доступными ссылками верхнего уровня и кнопками раскрытия. ↓/↑ открывают панель и фокусируют первую/последнюю ссылку.",
      "Escape закрывает панель и возвращает фокус к её кнопке. Клик снаружи, уход фокуса из навигации и уход мыши с меню тоже закрывают панель.",
      "Если в системе включено уменьшение движения, панели открываются и сменяются без анимации.",
      "Дайте nav понятный aria-label. Используйте уникальный value каждого пункта. Передавайте active ссылке текущей страницы.",
      "Панель открывается под всей навигацией, включая перенесённые строки, и ограничена её шириной. Контейнер с overflow:hidden может её обрезать. Для больших категорий и адаптивного аккордеона используйте Mega Menu.",
    ],
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    asChild:
      "Передаёт оформление и поведение ссылке роутера без вложенных ссылок",
    notes: "Поведение и доступность",
    browserSupport: "Поддержка браузеров",
    feature0:
      "Поворачивает стрелку без отдельного слоя, поэтому соседние надписи не дрожат. В старых браузерах стрелка переворачивается сразу.",
    featureResize:
      "Сохраняет положение открытой панели при изменении размера контейнера. В старых браузерах пересчёт происходит при изменении окна.",
  },
}

export function NavigationMenuDocs({ locale }: { locale: Locale }) {
  const t = content[locale]
  const props = [
    {
      name: "NavigationHeader.brand / brandHref",
      type: "string",
      description: t.brand,
    },
    {
      name: "NavigationHeader.navLabel",
      type: "string",
      description: t.navLabel,
    },
    {
      name: "NavigationHeader.items",
      type: "NavigationHeaderItem[]",
      description: t.items,
    },
    {
      name: "NavigationHeader.renderLink",
      type: "(props) => ReactElement",
      description: t.renderLink,
    },
    {
      name: "NavigationMenu.value / defaultValue",
      type: "string",
      default: '""',
      description: t.description3,
    },
    {
      name: "onValueChange",
      type: "(value: string) => void",
      description: t.description4,
    },
    {
      name: "openOnHover",
      type: "boolean",
      default: "true",
      description: t.openOnHover,
    },
    {
      name: "NavigationMenuItem.value",
      type: "string",
      description: t.description5,
    },
    {
      name: "NavigationMenuTrigger.disabled",
      type: "boolean",
      default: "false",
      description: t.description6,
    },
    {
      name: "NavigationMenuContent.children",
      type: "ReactNode",
      description: t.description7,
    },
    {
      name: "NavigationMenuLink.href",
      type: "string",
      description: t.description8,
    },
    {
      name: "NavigationMenuLink.active",
      type: "boolean",
      default: "false",
      description: t.description9,
    },
    {
      name: "NavigationMenuLink.asChild",
      type: "boolean",
      default: "false",
      description: t.asChild,
    },
    {
      name: "className / HTML props",
      type: "HTMLAttributes",
      description: t.description10,
    },
  ]
  const examples = [
    {
      title: "RTL",
      description: t.description2,
      demo: <NavigationMenuDemo rtl />,
      code: `<NavigationHeader dir="rtl" />`,
    },
  ]
  const notes = t.notes11
  const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <>
      <p className="text-muted-foreground">{t.intro1}</p>
      <BrowserSupport
        title={t.browserSupport}
        features={[
          {
            featureId: "registered-custom-properties",
            description: t.feature0,
          },
          { featureId: "resize-observer", description: t.featureResize },
        ]}
      />
      <div className="space-y-4">
        <h2 id="installation" className={h2}>
          {t.installation}
        </h2>
        <InstallCommand packageName="@gooseui/navigation-menu" />
      </div>
      <div className="space-y-4">
        <h2 id="usage" className={h2}>
          {t.usage}
        </h2>
        <CodeBlock>{`import { NavigationHeader } from "@/components/blocks/headers/header-navigation-menu"

<NavigationHeader
  brand="Arkelmo"
  items={[
    { id: "work", label: "Work", href: "/work" },
    {
      id: "resources",
      label: "Resources",
      links: [
        { label: "Documentation", href: "/docs" },
        { label: "Blog", href: "/blog" },
      ],
    },
  ]}
/>`}</CodeBlock>
      </div>
      <div className="space-y-8">
        <h2 id="examples" className={h2}>
          {t.examples}
        </h2>
        {examples.map((example) => (
          <div key={example.title}>
            <h3 className="text-lg font-medium mb-3">{example.title}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {example.description}
            </p>
            <div className="min-h-64 rounded-lg border bg-background">
              {example.demo}
            </div>
            {example.code && (
              <CodeBlock className="mt-4">{example.code}</CodeBlock>
            )}
          </div>
        ))}
      </div>
      <DocsPropsTable props={props} />
      <div className="space-y-4">
        <h2 id="behavior" className={h2}>
          {t.notes}
        </h2>
        <ul className="list-disc space-y-2 ps-6 text-sm text-muted-foreground">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </>
  )
}
