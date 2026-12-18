# Новые компоненты GooseUI — результат локальной работы

Актуальное состояние после пользовательской приёмки: [исправления по комментариям](2026-12-13-owner-review-fixes.md). Direction удалён; осталось 11 новых компонентов в реестре черновиков. Ниже сохранён отчёт первоначального этапа.

Дата:13 декабря 2026. Применён проектный `.claude/skills/add-component/SKILL.md`; первоначальный пропуск этого скилла исправлен. Инвентаризация инструкций: [отчёт](2026-12-13-claude-instructions-audit.md).

Созданы 12 компонентов с документацией EN/RU, примерами, карточками, пунктами навигации и манифестами. Существующий Empty проверен без изменения его исходника и пользовательского решения.

## Компоненты

| Компонент | Страница локально | Источник и манифест | BrowserSupport IDs |
|---|---|---|---|
| Date Picker | [RU](http://localhost:3000/ru/docs/components/date-picker), [EN](http://localhost:3000/docs/components/date-picker) | [исходник](../../registry/gooseui/ui/date-picker.tsx), [манифест](../../review/manifests/date-picker.json) | popover, anchor-positioning, starting-style, transition-behavior |
| Hover Card | [RU](http://localhost:3000/ru/docs/components/hover-card), [EN](http://localhost:3000/docs/components/hover-card) | [исходник](../../registry/gooseui/ui/hover-card.tsx), [манифест](../../review/manifests/hover-card.json) | popover, anchor-positioning, starting-style, transition-behavior |
| Navigation Menu | [RU](http://localhost:3000/ru/docs/components/navigation-menu), [EN](http://localhost:3000/docs/components/navigation-menu) | [исходник](../../registry/gooseui/ui/navigation-menu.tsx), [манифест](../../review/manifests/navigation-menu.json) | starting-style |
| Attachment | [RU](http://localhost:3000/ru/docs/components/attachment), [EN](http://localhost:3000/docs/components/attachment) | [исходник](../../registry/gooseui/ui/attachment.tsx), [манифест](../../review/manifests/attachment.json) | Нет современных API, требующих отдельной таблицы |
| Bubble | [RU](http://localhost:3000/ru/docs/components/bubble), [EN](http://localhost:3000/docs/components/bubble) | [исходник](../../registry/gooseui/ui/bubble.tsx), [манифест](../../review/manifests/bubble.json) | Нет современных API, требующих отдельной таблицы |
| Message | [RU](http://localhost:3000/ru/docs/components/message), [EN](http://localhost:3000/docs/components/message) | [исходник](../../registry/gooseui/ui/message.tsx), [манифест](../../review/manifests/message.json) | Нет современных API, требующих отдельной таблицы |
| Marker | [RU](http://localhost:3000/ru/docs/components/marker), [EN](http://localhost:3000/docs/components/marker) | [исходник](../../registry/gooseui/ui/marker.tsx), [манифест](../../review/manifests/marker.json) | Нет современных API, требующих отдельной таблицы |
| Trace | [RU](http://localhost:3000/ru/docs/components/trace), [EN](http://localhost:3000/docs/components/trace) | [исходник](../../registry/gooseui/ui/trace.tsx), [манифест](../../review/manifests/trace.json) | details |
| Message Scroller | [RU](http://localhost:3000/ru/docs/components/message-scroller), [EN](http://localhost:3000/docs/components/message-scroller) | [исходник](../../registry/gooseui/ui/message-scroller.tsx), [манифест](../../review/manifests/message-scroller.json) | Нет современных API, требующих отдельной таблицы |
| Questionnaire | [RU](http://localhost:3000/ru/docs/components/questionnaire), [EN](http://localhost:3000/docs/components/questionnaire) | [исходник](../../registry/gooseui/ui/questionnaire.tsx), [манифест](../../review/manifests/questionnaire.json) | Нет современных API, требующих отдельной таблицы |
| Code Block | [RU](http://localhost:3000/ru/docs/components/code-block), [EN](http://localhost:3000/docs/components/code-block) | [исходник](../../registry/gooseui/ui/code-block.tsx), [манифест](../../review/manifests/code-block.json) | async-clipboard, resize-observer |
| Direction | [RU](http://localhost:3000/ru/docs/components/direction), [EN](http://localhost:3000/docs/components/direction) | [исходник](../../registry/gooseui/ui/direction.tsx), [манифест](../../review/manifests/direction.json) | Нет современных API, требующих отдельной таблицы |

## Реестры и приёмка

Все 12 новых записей находятся в `registry.drafts.json`, собраны в gitignored `public/r-drafts`. Итого 17draft items, основной реестр 160items. Для каждого нового элемента проверены состав файлов, совпадение содержимого JSON с исходниками, соответствие манифесту и замыкание внутренних зависимостей. Новые npm-зависимости не добавлялись.

Основной `registry.json`, `lib/config/registry.ts`, существующие Empty/AnimatedIcon и `components/docs/code-block.tsx` побайтно совпадают со снимком начала этой задачи. Новые `/r/{slug}.json` отсутствуют. Команды установки новых записей после гидрации используют `http://localhost:3000/r-drafts/{slug}.json`; прежние компоненты сохраняют `@gooseui/{slug}`.

DatePicker получил пользовательское решение accepted через reviewPOST в 20:47:52. Оно сохранено; запись остаётся в реестре черновиков до отдельного запроса о продвижении. Агент не принимал остальные новые компоненты. Не выполнялись push, коммиты и внешняя публикация.

## Исправления по проверкам и замечаниям

- DatePicker не масштабируется при hover/active и имеет одну обводку календаря. Начальные/управляемые диапазоны также проверяются на запрещённые дни внутри периода.
- HoverCard обновляет публичный ref при замене asChildhost, очищает ref и таймеры.
- Три первоначально несогласованные страницы приведены к прямому шаблону Dict EN/RU с BrowserSupport перед Preview. Демо используют готовые контролы GooseUI и i18nссылки.
- Таблицы свойств получили служебную `PropsTableScroll`: круглые registryButton, затухание по краям, видимый тонкий scrollbar, RTL, reducedmotion и очистка наблюдателей. API DocsPropsTable сохранён, сама таблица остаётся серверным содержимым.
- AGENTS.md теперь прямо требует читать CLAUDE.md, add-component и шаблон. В CLAUDE.md исправлен старый краткий checklist, отправлявший новые записи в основной реестр.

## Проверки

| Проверка | Результат |
|---|---|
| `node --test review/shadcn/*.test.mjs` до последнего helperfix |34/34|
| `node --test review/shadcn/props-table-scroll.test.mjs` после helperfix |2/2, LTR/RTL, мышь, края, resize, wheel не перехватывается|
| `pnpm typecheck` после последней правки |PASS|
| `pnpm lint` после последней правки |exit0,2 существующих warnings и 1info|
| `pnpm check:browser` |PASS,68проверок возможностей|
| `pnpm validate:nav` |PASS,163 пункта|
| `node scripts/generate-card-previews.mjs` |127 превью|
| `pnpm registry:build:drafts` |PASS,17 записей|
| Основная сборка `pnpm exec shadcn build registry.json -o <изолированный каталог>` |PASS,отслеживаемые public-файлы не перезаписаны|
| Проверка 12артефактов черновиков и dependencies |PASS|
|26 маршрутов:13 компонентов ×EN/RU, каждый 1280/375 ×light/dark |104 варианта PASS, без pageerror/hydration и переполнения|
| Локальные команды установки, каталог/боковое меню |PASS для 12 новых иEmpty|
| Поиск через настоящее окно сайта |PASS,все 12 новых|
| После последней правки: таблица EN/RU в 375dark |PASS, реальная мышиная прокрутка, без pageerror/переполнения|
| Независимые taskreviews, итоговый review и повторная проверка изменённых файлов последнегоfix |PASS, материальных открытых findings нет|

Для современных идентификаторов возможностей используются настоящие BASELINE_CHECKS; общий ResizeObserverprobe — `typeof ResizeObserver === "function"`. Остальные probes уже существовали.

## Ограничения проверки

`node scripts/measure-js.mjs` запущен, но падает на прежнем `registry/gooseui/css/switch/switch.module.css`: esbuild не получает путь вывода CSS. Замер размеров основного реестра поэтому не завершён; значения не выдумывались. Новые компоненты реестра не являются причиной сбоя.

Существующий счётчик GitHub Stars получил 5 внешнихHTTP403 в ходе smoke. Эти сетевые ошибки записаны отдельно в QAрезультатах; ошибок компонентов/локальных ресурсов и гидрации не было. Старую русскую служебную `data-dev-only`панель приёмки исключили из проверки кириллицы английского публичного содержимого. Её язык и интерфейс не меняли.

Исчерпывающий список принятых организационных решений:

1. Работать в существующей пользовательской папке без коммитов/нового worktree, поскольку задача зависит от множества прежних правок. Цена ошибки: сложнее отделять изменения; компенсировано snapshots и scopedreview.
2. Считать «делай всё» разрешением на реализацию перечисленных в аудите компонентов и обычные проектные решения. Цена ошибки: лишние обратимые черновики; публикации нет.
3. Один implementationworker за раз, primary параллельно выполняет непересекающуюся Task2, затем централизованную интеграцию. Цена ошибки: конфликты; владение разделено, проверки пройдены.
4. Уточнение пользователя о черновиках имеет приоритет над прежним планом продвижения. Цена: требуется отдельное явное продвижение после приёмки; существующие решения сохранены.
5. Проверять английское публичное содержимое отдельно от прежней русской служебной панели. Цена: локализация служебной панели остаётся отдельной задачей.
6. Сохранить рабочий журнал и логи, поскольку работа остаётся без коммитов и githistory не хранит эти новые исходники. Цена: служебные QA-файлы, исключённые из Git остаются локально; при gitcleanони потеряются.

Локальный devserver оставлен работающим на http://localhost:3000. Пользовательская вкладка не закрыта и не перенаправлялась во время фоновых тестов.
