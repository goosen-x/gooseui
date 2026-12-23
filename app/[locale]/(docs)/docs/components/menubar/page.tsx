import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
} from "@/registry/gooseui/ui/menubar"
import { MenubarDemo } from "./menubar-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Menubar",
  description:
    "A horizontal menu bar (File, Edit, View) built from native popovers",
  intro:
    "A desktop-style menu bar. Every menu is a native popover opened by a popovertarget button, so opening, closing on Escape or a click outside and the top layer come from the browser. CSS anchor positioning puts each menu under its trigger and flips it when there is no room. A small client script adds the keyboard model of a menubar: Left and Right move between menus, Up and Down between items, Home and End jump to the ends, typing a letter jumps to a matching item, and hovering another trigger while a menu is open switches to it.",
  browserSupport: "Browser Support",
  supportPopover:
    "Opens and closes every menu in the top layer, with light dismiss and Escape.",
  supportAnchor:
    "Places each menu under its trigger and flips it. Without it a small script computes the position.",
  supportStarting:
    "Fades the menu in when it opens. Without it the menu appears at once.",
  supportTransition:
    "Fades the menu out when it closes. Without it the menu disappears at once.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  demo: {
    ariaLabel: "Application menu",
    file: "File",
    edit: "Edit",
    view: "View",
    newFile: "New file",
    open: "Open",
    save: "Save",
    print: "Print",
    undo: "Undo",
    redo: "Redo",
    cut: "Cut",
    copy: "Copy",
    paste: "Paste",
    showToolbar: "Show toolbar",
    showStatusBar: "Show status bar",
    zoom: "Zoom",
    zoomSmall: "Small",
    zoomNormal: "Normal",
    zoomLarge: "Large",
    chosen: "Chosen",
  },
  keyboardTitle: "Keyboard",
  keyboardText:
    "Tab enters the bar once. Left and Right switch menus, Down or Enter opens a menu and focuses its first item, Up opens it on the last item, Escape closes it and returns to the trigger.",
  keys: [
    ["← →", "Move between menus (opens the neighbour if a menu is open)"],
    ["↓ ↑", "Open the menu / move between items"],
    ["Home End", "First and last menu or item"],
    ["A–Z", "Jump to the item that starts with the typed letters"],
    ["Esc", "Close the menu and return focus to its trigger"],
  ],
  linksTitle: "Links and plain items",
  linksText:
    "MenubarItem with asChild turns a link into a menu item. MenubarCheckboxItem and MenubarRadioItem keep their state in aria-checked; keepOpen leaves the menu open after a choice.",
  props: "Props",
  pAsChild: "Render the only child, for example an <a>, instead of a button",
  pInset: "Indent the label to line up with items that have a check indicator",
  pVariant: "Visual variant of the item",
  pKeepOpen: "Keep the menu open after the item is chosen",
  pChecked:
    "Initial state of a checkbox or radio item. The client script toggles it on click",
  pId: "id of the content element (MenubarMenu). Generated when omitted",
  pClassName: "Additional CSS classes",
  features: "Features",
  featureList: [
    'Menus open, close on Escape and on a click outside without any JavaScript: popover="auto" with a popovertarget trigger.',
    'role="menubar", role="menu" and role="menuitem" / "menuitemcheckbox" / "menuitemradio", aria-haspopup and aria-expanded on triggers.',
    "Roving tab stop: Tab enters and leaves the bar in one step, arrows move inside.",
    "Trigger and content are linked without React context, so the parts stay server components. Keep MenubarTrigger and MenubarContent as direct children of MenubarMenu.",
    "No submenus yet: use a separate menu or a Popover for nested choices.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Menubar",
    description:
      "Горизонтальная панель меню (File, Edit, View) на нативных popover",
    intro:
      "Панель меню в духе десктопных приложений. Каждое меню — нативный popover, который открывает кнопка с popovertarget, поэтому открытие, закрытие по Escape и клику снаружи и верхний слой даёт браузер. CSS anchor positioning ставит меню под триггером и переворачивает его, если места нет. Небольшой клиентский скрипт добавляет клавиатурную модель menubar: стрелки влево и вправо переключают меню, вверх и вниз ходят по пунктам, Home и End прыгают к краям, набранная буква переходит к подходящему пункту, а наведение на другой триггер при открытом меню переключает на него.",
    browserSupport: "Поддержка браузеров",
    supportPopover:
      "Открывает и закрывает каждое меню в верхнем слое, закрытие по клику снаружи и Escape.",
    supportAnchor:
      "Ставит каждое меню под триггером и переворачивает его. Без поддержки позицию считает небольшой скрипт.",
    supportStarting:
      "Плавно показывает меню при открытии. Без поддержки оно появляется сразу.",
    supportTransition:
      "Плавно скрывает меню при закрытии. Без поддержки оно исчезает сразу.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    demo: {
      ariaLabel: "Меню приложения",
      file: "Файл",
      edit: "Правка",
      view: "Вид",
      newFile: "Новый файл",
      open: "Открыть",
      save: "Сохранить",
      print: "Печать",
      undo: "Отменить",
      redo: "Повторить",
      cut: "Вырезать",
      copy: "Копировать",
      paste: "Вставить",
      showToolbar: "Показать панель инструментов",
      showStatusBar: "Показать строку состояния",
      zoom: "Масштаб",
      zoomSmall: "Мелкий",
      zoomNormal: "Обычный",
      zoomLarge: "Крупный",
      chosen: "Выбрано",
    },
    keyboardTitle: "Клавиатура",
    keyboardText:
      "Tab входит в панель один раз. Влево и вправо переключают меню, вниз или Enter открывает меню и ставит фокус на первый пункт, вверх открывает на последнем, Escape закрывает и возвращает фокус на триггер.",
    keys: [
      ["← →", "Переход между меню (открывает соседнее, если меню открыто)"],
      ["↓ ↑", "Открыть меню / ходить по пунктам"],
      ["Home End", "Первое и последнее меню или пункт"],
      ["A–Z", "Перейти к пункту, который начинается с набранных букв"],
      ["Esc", "Закрыть меню и вернуть фокус на триггер"],
    ],
    linksTitle: "Ссылки и обычные пункты",
    linksText:
      "MenubarItem с asChild превращает ссылку в пункт меню. MenubarCheckboxItem и MenubarRadioItem хранят состояние в aria-checked; keepOpen оставляет меню открытым после выбора.",
    props: "Пропсы",
    pAsChild: "Отрисовать единственного потомка, например <a>, вместо кнопки",
    pInset: "Сдвинуть текст, чтобы он совпал с пунктами с галочкой",
    pVariant: "Визуальный вариант пункта",
    pKeepOpen: "Оставить меню открытым после выбора пункта",
    pChecked:
      "Начальное состояние пункта-флажка или переключателя. Клиентский скрипт меняет его по клику",
    pId: "id элемента с содержимым (MenubarMenu). Если не задан, генерируется",
    pClassName: "Дополнительные CSS-классы",
    features: "Возможности",
    featureList: [
      'Меню открываются, закрываются по Escape и по клику снаружи без JavaScript: popover="auto" и триггер с popovertarget.',
      'role="menubar", role="menu" и role="menuitem" / "menuitemcheckbox" / "menuitemradio", aria-haspopup и aria-expanded у триггеров.',
      "Единая точка Tab: Tab входит в панель и выходит из неё одним шагом, внутри ходят стрелки.",
      "Триггер и содержимое связаны без React-контекста, поэтому части остаются серверными компонентами. Держите MenubarTrigger и MenubarContent прямыми детьми MenubarMenu.",
      "Подменю пока нет: для вложенного выбора используйте отдельное меню или Popover.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/menubar",
    title: t.title,
    description: t.description,
  })
}

export default async function MenubarPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "popover", description: t.supportPopover },
            { featureId: "anchor-positioning", description: t.supportAnchor },
            { featureId: "starting-style", description: t.supportStarting },
            {
              featureId: "transition-behavior",
              description: t.supportTransition,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex min-h-72 justify-center rounded-lg bg-muted/30 px-4 py-12">
            <div className="self-start">
              <MenubarDemo t={t.demo} />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="menubar" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="menubar"
            react={`import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

export default function Example() {
  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            New file <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>Open</MenubarItem>
          <MenubarSeparator />
          <MenubarItem disabled>Print</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.keyboardTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.keyboardText}
              </p>
              <ul className="space-y-1 text-sm">
                {t.keys.map(([key, text]) => (
                  <li key={key} className="flex gap-3">
                    <kbd className="min-w-20 rounded border bg-muted px-1.5 py-0.5 text-center font-mono text-xs">
                      {key}
                    </kbd>
                    <span className="text-muted-foreground">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.linksTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.linksText}
              </p>
              <div className="flex min-h-48 justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="self-start">
                  <Menubar>
                    <MenubarMenu>
                      <MenubarTrigger>{t.demo.file}</MenubarTrigger>
                      <MenubarContent>
                        <MenubarItem asChild>
                          <a href="/docs/components">GooseUI</a>
                        </MenubarItem>
                        <MenubarItem variant="destructive">
                          {t.demo.cut}
                        </MenubarItem>
                      </MenubarContent>
                    </MenubarMenu>
                  </Menubar>
                </div>
              </div>
              <CodeBlock className="mt-4">{`<MenubarItem asChild>
  <a href="/docs">Docs</a>
</MenubarItem>
<MenubarCheckboxItem checked keepOpen>Show toolbar</MenubarCheckboxItem>
<MenubarRadioGroup>
  <MenubarRadioItem checked>Normal</MenubarRadioItem>
  <MenubarRadioItem>Large</MenubarRadioItem>
</MenubarRadioGroup>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: t.pAsChild,
            },
            { name: "inset", type: "boolean", description: t.pInset },
            {
              name: "variant",
              type: '"default" | "destructive"',
              default: '"default"',
              description: t.pVariant,
            },
            {
              name: "keepOpen",
              type: "boolean",
              default: "false",
              description: t.pKeepOpen,
            },
            {
              name: "checked",
              type: "boolean",
              default: "false",
              description: t.pChecked,
            },
            { name: "id", type: "string", description: t.pId },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.featureList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
