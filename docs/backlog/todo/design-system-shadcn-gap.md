# Дизайн-система: недостающие базовые компоненты (сверка с shadcn)

#p1 #component

## Описание

Сверка каталога shadcn/ui (`https://ui.shadcn.com/r/index.json`, тип `registry:ui`, 54 компонента) с реестром GooseUI на 2026-11-23. Цель: набор «кирпичиков», из которых можно собрать сайт целиком, а не набор отдельных компонентов.

Правило для всех новых компонентов: нативный HTML и современный CSS, JavaScript только там, где без него нельзя, без npm-зависимостей (см. `CLAUDE.md`, раздел Registry rules).

## Что уже есть

**Как у shadcn (23):** tooltip, dropdown-menu, dialog, sheet, button, card, carousel, checkbox, input, label, textarea, switch, slider, badge, skeleton, separator, kbd, breadcrumb, toggle, toggle-group, tabs, collapsible, sonner.

**Аналоги под другим именем (9):**

| shadcn | GooseUI |
| --- | --- |
| accordion | details-accordion |
| input-otp | otp-input |
| radio-group | radio |
| hover-card | responsive-hint / anchor-tooltip |
| navigation-menu | mega-menu |
| command | search-panel |
| toast | custom-toast |
| progress | progress-ring / step-progress |
| scroll-area | scroll-container |

## Чего нет (21)

Размер: S — до пары часов, M — день, L — несколько дней.

### Формы
- [x] **select / native-select** (черновик, ждёт приёмки) — нативный `<select>`, кастомный вид через `appearance: base-select` как улучшение (M)
- [x] **combobox** (черновик, ждёт приёмки) — `<input list>` + `<datalist>` (S); со своим списком на popover (L)
- [x] **field** (черновик, ждёт приёмки) — подпись, поле, подсказка, ошибка; ошибки через `:user-invalid`. Заменяет удалённый Smart Form (S)
- [x] **input-group** (черновик, ждёт приёмки) — поле с префиксом/суффиксом, `<fieldset>` + CSS (S)
- [x] **form** (черновик, ждёт приёмки) — формы на нативной валидации, без react-hook-form (S)
- [x] **button-group** (черновик, ждёт приёмки) — группа кнопок, flex и общие скругления (S)

### Оверлеи
- [x] **popover** (черновик, ждёт приёмки) — атрибут `popover` + `popovertarget`, anchor positioning как улучшение (S)
- [x] **alert-dialog** (черновик, ждёт приёмки) — `<dialog role="alertdialog">` (S)
- [x] **drawer** (черновик, ждёт приёмки) — `<dialog>` снизу, закрытие свайпом (M)
- [x] **context-menu** (черновик, ждёт приёмки) — `popover` + немного JS на `contextmenu` (M)
- [x] **menubar** (черновик, ждёт приёмки) — набор popover-меню (M)

### Навигация
- [x] **pagination** (черновик, ждёт приёмки) — ссылки `<a>` + CSS (S)
- [x] **sidebar** (черновик, ждёт приёмки) — `<aside>` + `<details>` / чекбокс; основа есть в `components/ui/sidebar.tsx` сайта (L)

### Данные
- [x] **table** (черновик, ждёт приёмки) — `<table>` + CSS, сортировка как улучшение (S)
- [x] **avatar** (черновик, ждёт приёмки) — `<img>` + запасной вариант с инициалами на CSS (S)
- [x] **item** (черновик, ждёт приёмки) — строка списка: иконка, текст, действие (S)
- [x] **empty** (черновик, ждёт приёмки) — пустое состояние (S)
- [x] **chart** (черновик, ждёт приёмки) — SVG + CSS-переменные; основа есть в radar-chart, gauge, activity-heatmap (L)
- [x] **calendar** (черновик, ждёт приёмки) — `<table>` + минимум JS; основа есть в booking-calendar (L)

### Обратная связь
- [x] **alert** (черновик, ждёт приёмки) — `role="alert"` + CSS, варианты как у badge (S)
- [x] **spinner** (черновик, ждёт приёмки) — чистый CSS (S)

### Раскладка
- [x] **aspect-ratio** (черновик, ждёт приёмки) — CSS `aspect-ratio` (S)
- [x] **resizable** (черновик, ждёт приёмки) — CSS `resize`; настоящий split pane требует JS (M)

## Порядок

1. **Волна 1:** table, select, popover, alert, avatar, pagination, field, form, drawer, aspect-ratio.
2. **Волна 2:** alert-dialog, input-group, button-group, combobox, spinner, empty, item.
3. **Волна 3:** context-menu, menubar, sidebar, calendar, chart, resizable.

Каждый компонент проходит конвейер: страница на двух языках, превью, `pnpm test:components`, приёмка владельцем в панели на странице (dev), только потом прод.

## Заметки

- Сайт сам должен собираться из этих компонентов: после появления компонента заменить им локальные версии в `components/ui/*` и убрать сторонний пакет, если он был.
- Перед волной перепроверить список: shadcn добавляет компоненты.

---

Создано: 2026-11-23
Статус: todo
