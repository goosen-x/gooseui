# Все компоненты в трёх форматах

#p2 #improvement #docs

## Описание

Каждый компонент нужно дать в трёх форматах. На странице документации в «Установке» переключатель «Код» (React или HTML), у React второй переключатель «Стили» (Tailwind или CSS Modules). «Использование» показывает код под тот же выбор.

| Код | Стили | Что получает пользователь |
| --- | --- | --- |
| React | Tailwind | `npx shadcn add @gooseui/<slug>`, как сейчас |
| React | CSS Modules | `npx shadcn add @gooseui/<slug>-css`: папка `components/ui/<slug>/` с `<slug>.tsx` и `<slug>.module.css` |
| HTML | — | Самостоятельные HTML и CSS с токенами и тёмной темой, vanilla JS только где нужен. «Скопировать всё», «Открыть в CodePen» |

Решение владельца 19.12.2026: у HTML один формат, самостоятельный HTML + красивый ручной CSS + минимальный vanilla JS. Формат HTML + Tailwind убран везде (генерация, документация, копирование, CodePen, llms). React + Tailwind и React + CSS Modules остаются.

Сейчас HTML-версия есть у 64 компонентов и эффектов, React + CSS Modules опубликован у Switch, остальные модули в черновиках.

## Как устроено сейчас

- HTML-версии собирает `pnpm html:build` (`scripts/generate-html-snippets.tsx`) из написанных руками `scripts/html-plain/<slug>.html`, `.css` и необязательного `.js` и пишет `components/docs/html-snippets.generated.ts`. React не рендерится, Tailwind не участвует. Генератор добавляет к CSS только используемые токены темы (`:root`, `.dark`) и проверяет исходники (`lintPlain` в `scripts/plain-css.ts`).
- Исходники React + CSS лежат в `registry/gooseui/css/<slug>/`, пункт `<slug>-css` в `registry.json`. Через shadcn CLI 3.8 это проверено: в чистом проекте на Next.js 15 без Tailwind оба файла встают в папку, `next build` проходит.
- Переключатели, команда установки и код — `components/docs/usage-code.tsx` (`CodeInstall`, `UsageCode`). Выбор общий для страницы и запоминается в localStorage.
- `llms.txt`, `llms-full.txt` и `/docs/<kind>/<slug>.md` подхватывают новые форматы сами (`lib/llms.ts`).

## Задачи

- [ ] React + CSS для Tabs, Hint, Marquee, Details Accordion (пилот).
- [ ] Порядок перевода остальных: сначала компоненты без JS (около 40% реестра), потом с поведением, эффекты в конце.
- [ ] На каждый компонент: `registry/gooseui/css/<slug>/<slug>.module.css` с короткими классами (`.root`, `.thumb`), токены `--primary` и т. п., состояния через `data-*` и CSS-селекторы; пункт `<slug>-css` в `registry.json`; `UsageCode` и `CodeInstall` на странице.
- [ ] HTML-версия для новых компонентов: `scripts/html-plain/<slug>.html|.css[.js]`, отдельная задача расширения.
- [x] 19.12: HTML-версия больше не выводится из Tailwind: для всех 64 экспортов разметка с классами `goose-` и CSS написаны руками.
- [ ] Проверка в CI: у каждого `<slug>-css` есть оба файла, `pnpm html:build` не меняет сгенерированный файл (иначе его забыли пересобрать).
- [ ] Хуки (`registry:hook`) не трогать, у них стилей нет.

## Документация про HTML и CSS

Сейчас про форматы знают только страницы пяти пилотных компонентов. Общие страницы документации пишут об одном React.

- [ ] «Введение» (`/docs`) и README: GooseUI работает на React (Tailwind или CSS Modules) и на обычном HTML (свой CSS). Таблица трёх форматов. README обновлён 19.12.
- [ ] «Установка» (`/docs/installation`): отдельный раздел «HTML»: подключить токены и тёмную тему (один CSS-файл), куда класть CSS компонента и скрипт, как переключать `.dark`. Раздел «React + CSS-модули»: команда `@gooseui/<slug>-css`, какие сборщики подхватывают `.module.css`.
- [ ] Общий файл токенов для HTML: `gooseui.pro/tokens.css` (`:root`, `.dark`), чтобы не копировать токены в каждый компонент.
- [ ] Гайды по стекам из `ideas/vanilla-js-copy-paste.md`: HTML + Vite, Astro, Laravel, Next.js.
- [ ] «CLI» (`/docs/cli`): пункты `*-css` и чем они отличаются.
- [ ] `llms.txt`: в шапке коротко про форматы и ссылка на раздел про HTML.

## Тесты: каждый формат должен работать

Компонент считается переведённым, когда все три формата прошли проверку в браузере. Совпадения кода по виду мало. На пилоте я проверял руками: страница с одним HTML и CSS, страница с Tailwind из CDN, установка через shadcn CLI в чистый проект Next.js. Нужно превратить это в команду `pnpm test:formats [slug]` и гонять её в CI.

- [x] **HTML.** `pnpm test:html-exports` (`scripts/check-html-exports.mjs`) собирает ровно тот документ, что уходит в CodePen, без сети, Tailwind и React. Проверяет в Playwright: ошибок нет, превью не пустое, нет переполнения, `cursor: pointer`, видимый фокус, axe, поведение по сценариям. Две темы и две ширины. Там же проверка «Скопировать всё» и Markdown для llms.
- [ ] **React + CSS.** В чистый проект Next.js без Tailwind поставить `@gooseui/<slug>-css` через shadcn CLI с локального реестра, выполнить `next build`, открыть страницу и повторить те же проверки.
- [ ] **React + Tailwind.** Уже проверяет `pnpm test:components` (`scripts/check-components.mjs`, сценарии в `review/manifests/<slug>.json`). Те же сценарии взять для двух других форматов, чтобы проверки не писать заново.
- [ ] **Сверка вида.** Скриншот каждого формата сравнить с React + Tailwind (для HTML есть `OLD_SNIPPETS` + `COMPARE_DIR` в `check-html-exports.mjs`). Небольшая разница допустима, сломанная вёрстка нет.
- [ ] **Сборка.** `pnpm html:build` и `pnpm registry:build` без изменений в git (всё пересобрано), у каждого `<slug>-css` есть оба файла. `/docs/components/<slug>.md` отдаёт все форматы.
- [ ] В `scripts/check-components.mjs` путь к playwright-core захардкожен в кэш npx на ноутбуке. Для CI нужна зависимость в `package.json`.

## Заметки

- Комментарий в начале `.module.css` shadcn CLI при установке выбрасывает. Пояснения писать в `.tsx` или в доках.
- Разбор вариантов CSS (модули, `@scope`, CSS-in-JS, Sass) и пример на Switch: `docs/research/react-css-modules/README.md`.
- Идея целиком и решения пользователя: `docs/backlog/ideas/vanilla-js-copy-paste.md`, позиционирование: `docs/research/ai-vs-builders-positioning.md`.

---

Создано: 2026-11-26
Статус: todo
