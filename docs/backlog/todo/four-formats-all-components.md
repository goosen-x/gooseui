# Все компоненты в четырёх форматах

#p2 #improvement #docs

## Описание

Сейчас каждый компонент существует только как React + Tailwind. Нужно, чтобы его можно было взять в четырёх вариантах, а на странице документации в «Установке» выбрать нужный двумя переключателями: «Код» (React или HTML) и «Стили» (Tailwind или CSS). «Использование» показывает код под тот же выбор.

| Код | Стили | Что получает пользователь |
| --- | --- | --- |
| React | Tailwind | `npx shadcn add @gooseui/<slug>`, как сейчас |
| React | CSS | `npx shadcn add @gooseui/<slug>-css`: папка `components/ui/<slug>/` с `<slug>.tsx` и `<slug>.module.css` |
| HTML | CSS | Разметка, обычный CSS с токенами и тёмной темой, скрипт, если нужен. Кнопка «Скопировать всё» |
| HTML | Tailwind | Разметка с классами Tailwind, стили компонента, скрипт. Кнопка «Скопировать всё» |

Готово на пилоте (26.11.2026): Switch во всех четырёх. У Tabs, Hint, Marquee и Details Accordion три формата, React + CSS пока нет.

## Как устроено сейчас

- HTML-версии собирает `pnpm html:build` (`scripts/generate-html-snippets.tsx`): он рендерит пример из React и пишет `components/docs/html-snippets.generated.ts`. Вариант HTML + CSS получается так: компилятор Tailwind переводит в обычный CSS только те утилиты, что встречаются в разметке.
- Исходники React + CSS лежат в `registry/gooseui/css/<slug>/`, пункт `<slug>-css` в `registry.json`. Через shadcn CLI 3.8 это проверено: в чистом проекте на Next.js 15 без Tailwind оба файла встают в папку, `next build` проходит.
- Переключатели, команда установки и код — `components/docs/usage-code.tsx` (`CodeInstall`, `UsageCode`). Выбор общий для страницы и запоминается в localStorage.
- `llms.txt`, `llms-full.txt` и `/docs/<kind>/<slug>.md` подхватывают новые форматы сами (`lib/llms.ts`).

## Задачи

- [ ] React + CSS для Tabs, Hint, Marquee, Details Accordion (пилот).
- [ ] Порядок перевода остальных: сначала компоненты без JS (около 40% реестра), потом с поведением, эффекты в конце.
- [ ] На каждый компонент: `registry/gooseui/css/<slug>/<slug>.module.css` с короткими классами (`.root`, `.thumb`), токены `--primary` и т. п., состояния через `data-*` и CSS-селекторы; пункт `<slug>-css` в `registry.json`; пример в `scripts/generate-html-snippets.tsx`; `UsageCode` и `CodeInstall` на странице.
- [ ] Сделать CSS-модуль первоисточником для HTML + CSS: сборщик меняет `.root` на `.goose-<slug>-root` и кладёт всё в `@layer gooseui`. Тогда в HTML-версии будут понятные классы вместо `peer-checked:[&_.track]:fill-primary`.
- [ ] Проверка в CI: у каждого `<slug>-css` есть оба файла, `pnpm html:build` не меняет сгенерированный файл (иначе его забыли пересобрать).
- [ ] Хуки (`registry:hook`) не трогать, у них стилей нет.

## Документация про HTML и CSS

Сейчас про форматы знают только страницы пяти пилотных компонентов. Общие страницы документации пишут об одном React.

- [ ] «Введение» (`/docs`) и README: GooseUI работает на React и на обычном HTML, стили через Tailwind или CSS. Таблица четырёх форматов.
- [ ] «Установка» (`/docs/installation`): отдельный раздел «HTML»: подключить токены и тёмную тему (один CSS-файл), куда класть CSS компонента и скрипт, как переключать `.dark`. Раздел «React + CSS-модули»: команда `@gooseui/<slug>-css`, какие сборщики подхватывают `.module.css`.
- [ ] Общий файл токенов для HTML: `gooseui.pro/tokens.css` (`:root`, `.dark`), чтобы не копировать токены в каждый компонент.
- [ ] Гайды по стекам из `ideas/vanilla-js-copy-paste.md`: HTML + Vite, Astro, Laravel, Next.js.
- [ ] «CLI» (`/docs/cli`): пункты `*-css` и чем они отличаются.
- [ ] `llms.txt`: в шапке коротко про форматы и ссылка на раздел про HTML.

## Тесты: каждый формат должен работать

Компонент считается переведённым, когда все четыре формата прошли проверку в браузере. Совпадения кода по виду мало. На пилоте я проверял руками: страница с одним HTML и CSS, страница с Tailwind из CDN, установка через shadcn CLI в чистый проект Next.js. Нужно превратить это в команду `pnpm test:formats [slug]` и гонять её в CI.

- [ ] **HTML + CSS.** Собрать страницу из разметки, `plainCss` и скрипта без Tailwind и React. Проверить в Playwright: ошибок в консоли нет, элементы видны, поведение работает (клик, клавиатура, `details` открывается, вкладка переключается). Две темы, светлая и `.dark`.
- [ ] **HTML + Tailwind.** То же, но с Tailwind v4 (локальная сборка вместо CDN, чтобы тест не зависел от сети) и стилями компонента.
- [ ] **React + CSS.** В чистый проект Next.js без Tailwind поставить `@gooseui/<slug>-css` через shadcn CLI с локального реестра, выполнить `next build`, открыть страницу и повторить те же проверки.
- [ ] **React + Tailwind.** Уже проверяет `pnpm test:components` (`scripts/check-components.mjs`, сценарии в `review/manifests/<slug>.json`). Те же сценарии взять для трёх новых форматов, чтобы проверки не писать заново.
- [ ] **Сверка вида.** Скриншот каждого формата сравнить с React + Tailwind. Небольшая разница допустима, сломанная вёрстка нет.
- [ ] **Сборка.** `pnpm html:build` и `pnpm registry:build` без изменений в git (всё пересобрано), у каждого `<slug>-css` есть оба файла. `/docs/components/<slug>.md` отдаёт все форматы.
- [ ] В `scripts/check-components.mjs` путь к playwright-core захардкожен в кэш npx на ноутбуке. Для CI нужна зависимость в `package.json`.

## Заметки

- Комментарий в начале `.module.css` shadcn CLI при установке выбрасывает. Пояснения писать в `.tsx` или в доках.
- Разбор вариантов CSS (модули, `@scope`, CSS-in-JS, Sass) и пример на Switch: `docs/research/react-css-modules/README.md`.
- Идея целиком и решения пользователя: `docs/backlog/ideas/vanilla-js-copy-paste.md`, позиционирование: `docs/research/ai-vs-builders-positioning.md`.

---

Создано: 2026-11-26
Статус: todo
