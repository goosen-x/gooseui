# GooseUI на HTML и ванильном JS: копируй и вставляй

#p2 #feature #docs

## Описание

Сейчас компоненты ставятся только в React (shadcn CLI). Нужна версия, которую можно просто скопировать в любой проект без фреймворка: Astro, Laravel, Rails, Django, обычный HTML. Устанавливать ничего не нужно, копируешь разметку, CSS и небольшой скрипт.

Основа для этого уже есть: компоненты сделаны на нативном HTML и CSS (`<details>`, `<dialog>`, `popover`, радиокнопки с `:has()`), а около 40% реестра не отправляют в браузер ни строчки JavaScript. В них React нужен только как шаблон разметки.

Статус: в работе. Пилот 26.11 (5 компонентов), 17.12 раскатано на все 61 компонент без JavaScript: всего HTML-версий 64 (61 плюс Marquee, Tabs и Hint из пилота).

## Что хочется

- [ ] На docs-странице компонента вкладка «HTML» рядом с React: готовая разметка с Tailwind-классами и кнопка «Копировать».
- [ ] Для компонентов с поведением отдельный маленький скрипт на ванильном JS, который цепляется к `data-*` атрибутам (как у Preline): вставил `<script>` или модуль, и всё работает. Без зависимостей и сборки.
- [ ] Цвета и тема те же: CSS-переменные shadcn, тёмная тема через класс `.dark`.
- [ ] Вариант без Tailwind (обычный CSS) — решить позже, нужен ли.

## Варианты устройства (решить)

1. **Отдельные HTML-версии рядом с React.** Быстро начать, но разметку придётся поддерживать в двух местах.
2. **Общее ядро.** Разметка и скрипт на ванильном JS — первоисточник, React-компонент — тонкая обёртка над ними. Меньше расхождений, но нужен рефакторинг реестра.
3. Позже, если зайдёт: Vue и Svelte через реестры shadcn-vue и shadcn-svelte (тот же формат `registry.json`, отдельная сборка `/r/vue/*.json`).

Не подходит:
- Web Components: Shadow DOM плохо сочетается с Tailwind и темами shadcn, слабый SSR.
- Автоконвертеры (Mitosis): код низкого качества.

## Референсы

| Библиотека | Ссылка | Что понравилось |
| ---------- | ------ | --------------- |
| Preline UI | https://preline.co/docs | HTML + Tailwind, поведение через `data-hs-*` и один JS-файл, работает с любым фреймворком |
| Flowbite | https://flowbite.com/docs | Копируемые HTML-сниппеты и отдельные версии под фреймворки |
| daisyUI | https://daisyui.com | Компоненты на одних CSS-классах, без JS |
| shadcn-vue / shadcn-svelte | https://www.shadcn-vue.com, https://www.shadcn-svelte.com | Тот же формат реестра для других фреймворков |

## Задачи для реализации

- [x] Пилот (26.11): вкладки React / HTML в Usage у Switch, Details Accordion, Marquee, Tabs, Hint (`components/docs/usage-code.tsx`).
- [x] Со скриптом: Tabs (переключение `data-state` и `hidden`) и Hint (запасной путь без `interestfor`). Dialog и Copy Button — следующими.
- [x] Решить между вариантами 1 и 2 по итогам пилота. Решение пользователя 17.12: HTML и CSS генерируются из React-компонентов (renderToStaticMarkup и компилятор Tailwind), руками разметку не держим. Примеры лежат готовым кодом в `scripts/html-examples/<slug>.tsx`, по одному на компонент. Разбирать пример со страницы документации автоматически не стали: хрупко.
- [x] 17.12: все 61 компонент без JavaScript (группа 1). `pnpm html:check` в CI падает, если сгенерированный файл устарел. Сниппеты отдаёт серверная обёртка `components/docs/usage-code.tsx`, в браузер уходит только сниппет страницы (весь файл ~1 МБ).
  - `plainCss` несёт часть preflight Tailwind (отступы, заголовки, списки, кнопки, поля). Сброс действует только внутри `[data-gooseui]` (метка на корне сниппета) и лежит в слое `gooseui.reset`, ниже своего CSS компонента (`gooseui.components`). Утилиты без слоя сильнее обоих, как в Tailwind.
  - В `class` символ `>` пишется как есть (`has-[>svg]:px-3`): с `&gt;` такой класс не находит ни Tailwind в проекте, ни генератор plainCss.
  - Проверено: 64 компонента × (HTML + CSS, Tailwind из CDN) × (Chrome, WebKit) × (светлая, тёмная тема). Без ошибок консоли и битых запросов, CSS-вариант совпадает с Tailwind попиксельно. CodePen автоматом не проверить (защита Cloudflare от ботов), только руками.
- [x] 18.12: кнопка «Открыть в CodePen» рядом с «Скопировать всё» на всех 64 страницах (`CodePenButton` в `usage-code.client.tsx`). Предзагрузка CodePen (POST на `/pen/define`): пен открывается несохранённым, аккаунт не нужен. Всегда вариант с обычным CSS, тема пена как у сайта в момент клика. Проверено перехватом запроса: поля, тема, JS у Tabs, рендер пена без ошибок.
- [x] 19.12, решение владельца: у HTML один формат, самостоятельный HTML + ручной CSS + минимальный vanilla JS. HTML + Tailwind и генерация из React (`scripts/html-examples`, renderToStaticMarkup) удалены. Источник HTML-версий: `scripts/html-plain/<slug>.html|.css[.js]`, генератор только читает их, добавляет токены и проверяет (`lintPlain`). Пункты выше про генерацию из React и `plainCss` из Tailwind — история.
- [ ] Пены на аккаунте пользователя и коллекция GooseUI на CodePen (решение 25.11). API для создания пенов у CodePen нет: открыть кнопкой, Save, добавить в коллекцию. Сохранённый пен сам не обновляется.
- [ ] Группа 2, нужен маленький скрипт, как у Tabs и Hint: dialog, alert-dialog, sheet, drawer, popover, tooltip, collapsible, toggle, toggle-group, select, copy-button, copy-field, video-dialog, theme-toggle, carousel, resizable, range-slider, slider, compare-slider, cookie-consent, relative-time, digital-clock, animated-timer, activity-heatmap, gantt-chart, fade-scroller, reveal-on-scroll, scroll-to-top, toc-scrollspy, rating. Проверять каждый отдельно.
- Не переводим (много состояния, без React по сути переписывать): calendar, combobox, context-menu, data-table, dropzone, image-viewer, phone-input, search-panel, searchbar, tag-input, toast, theme-customizer, signature-pad, otp-input и похожие.
- [x] Генерация HTML из React (renderToStaticMarkup): `pnpm html:build` → `components/docs/html-snippets.generated.ts`. Проверено на чистой странице с Tailwind из CDN: все пять работают без React.
- [ ] Страница «Использование без React» в документации.
- [ ] Раздел «Фреймворки» по образцу https://preline.co/docs/frameworks.html (см. ниже).

## Гайды по стекам (как у Preline)

Пример: https://preline.co/docs/frameworks.html — сетка карточек (логотип, название, одна строка), две секции: «Установка» и «Особенности стека».

Стеки (порядок карточек):
- Фронтенд: HTML + Vite, React + Vite, Next.js, Vue, Nuxt, Angular, Astro, Svelte/SvelteKit, SolidJS, Qwik, Remix / React Router.
- Бэкенд и full-stack: Laravel (Blade), Livewire, Inertia, Symfony (Twig), Rails (Hotwire/Turbo), Phoenix LiveView, Django, Flask, Express, Hugo, ASP.NET Core / Blazor, Ember.

Одна страница гайда, единый шаблон:
1. Проверенная версия стека и ссылка на живой пример (playground / репозиторий-стартер).
2. Установка: CSS компонента уже несёт нужные токены GooseUI (CSS-переменные shadcn, `.dark`); общий файл токенов — открытый вопрос. Tailwind для HTML-версии не нужен.
3. Подключение скрипта GooseUI (ванильный JS): тег `<script type="module">` или импорт во входной точке (Vite entry, `app.js` у Laravel, клиентский компонент в Next.js).
4. Повторная инициализация после клиентской навигации и частичных обновлений: Next.js (`pathname`), Turbo (`turbo:load`), Livewire (`livewire:navigated`), HTMX (`htmx:afterSwap`), Astro (`astro:page-load`), SPA-роутеры. Если скрипт построен на делегировании событий от `document` и `MutationObserver`, этот шаг почти не нужен — заложить так в архитектуру.
5. Тёмная тема: переключение класса `.dark` и запоминание без мигания.
6. Частые проблемы и чеклист.
7. Ссылки на соседние гайды.

Начать с 4 гайдов: HTML + Vite, Next.js, Astro, Laravel. Остальные — по запросам.

## Живые песочницы (вместо своего CodePen)

Свою песочницу не строим — это отдельный продукт. Вместо неё кнопки у каждого примера:
- «Открыть в CodePen» — HTML-версия через CodePen Prefill API (POST-форма с html/css/js, без ключей). Плюс публичная коллекция GooseUI на CodePen: там ищут компоненты, это бесплатный трафик.
- «Открыть в StackBlitz» — через `@stackblitz/sdk` с шаблонами под стек (Vite + vanilla, React, Vue, Svelte, Astro): одна кнопка, выбор стека в меню.
- По желанию: редактируемое превью прямо на странице через Sandpack (MIT, от CodeSandbox), шаблоны vanilla/react/vue/svelte. Тяжелее по весу страницы — грузить только по клику.

Начать с CodePen для 5 пилотных компонентов: дёшево и сразу видно, пользуются ли.

Решение пользователя (2026-11-25):
- CodePen нравится — протестировать на пилоте. Пены публиковать с аккаунта пользователя на CodePen (заодно прокачать аккаунт), собрать в коллекцию GooseUI.
- StackBlitz пользователь не знает — когда дойдём до этой идеи, сначала предложить ему ознакомиться (коротко: что это, как выглядит, пример кнопки «Open in StackBlitz» у другой библиотеки), потом решать.
- Sandpack / CodeSandbox на странице — нет: страница станет тяжёлой.

## Заметки

Разбор позиционирования «ИИ против конструкторов» и план шагов (26.11): `docs/research/ai-vs-builders-positioning.md`.

Связано с позиционированием «минимум JavaScript» (README, `gooseui-min-js-direction`). Агентам пригодится вместе с `llms.txt` и страницей про MCP (shadcn MCP уже умеет работать с `@gooseui`).

---

Создано: 2026-11-25
Статус: idea
