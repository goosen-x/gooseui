# Чего не хватает GooseUI относительно shadcn/ui

Проверено: 2026-12-13T11:03:37.771Z. Сравнивается локальная библиотека, а не публикации в 21st.dev.

Источник: [актуальный каталог shadcn/ui](https://ui.shadcn.com/docs/components), 66 тем компонентов. Дополнительно проверен официальный registry через shadcn MCP: 61 элемент registry:ui. Каталог документации выбран основным: в нём есть составные примеры и новые позиции, которые не полностью совпадают с выдачей registry. AI Elements и Blocks отдельно не включены.

## Результат

- 53 позиции уже имеют компонент или аналог в основном каталоге: 47 совпадений по имени и 6 смысловых соответствий.
- 3 сценария реализованы частично.
- 1 позиция есть в черновиках — Empty.
- 1 есть только внутри сайта — Code Block.
- 8 полностью отсутствуют как готовые компоненты/сценарии.

Это инвентаризация наличия и основных сценариев, а не подтверждение совместимости публичных API, поведения во всех браузерах или доступности всех 53 компонентов. Для шести аналогов просмотрена реализация; для прямых совпадений проверены registry и существование исходных файлов.

## Полностью отсутствуют

| Компонент | Приоритет | Что добавить | Имеющаяся основа |
|---|---|---|---|
| [Bubble](https://ui.shadcn.com/docs/components/bubble) | P1 | Нет самостоятельной поверхности сообщения с выравниванием, группировкой и реакциями. | `card` |
| [Date Picker](https://ui.shadcn.com/docs/components/date-picker) | P0 | Есть Calendar с single/range, локалью и ограничениями и есть Popover. Не оформлено единое поле выбора даты/диапазона с триггером, форматированием и жизненным циклом открытия/закрытия. | `calendar`, `popover`, `input` |
| [Direction](https://ui.shadcn.com/docs/components/direction) | P2 | Нет отдельного решения Direction/единого контракта RTL. Некоторые компоненты уже учитывают dir(rtl), поэтому это не отсутствие всей RTL-поддержки. Для GooseUI предпочтительны native dir и logical CSS; provider сам по себе не цель. | — |
| [Hover Card](https://ui.shadcn.com/docs/components/hover-card) | P0 | Нет карточки предпросмотра ссылки/профиля по hover и focus с задержками и переносом указателя на карточку. Hint рассчитан на обычный текст, не заменяет такой сценарий. | `popover`, `avatar`, `card` |
| [Marker](https://ui.shadcn.com/docs/components/marker) | P1 | Нет отдельной строки системного события/статуса или подписанного разделителя внутри переписки. | `separator`, `spinner` |
| [Message](https://ui.shadcn.com/docs/components/message) | P1 | Нет сообщения чата с автором/аватаром, заголовком, временем, содержимым и действиями. | `avatar`, `relative-time` |
| [Message Scroller](https://ui.shadcn.com/docs/components/message-scroller) | P1 | Обычный scroll контейнер есть. Нет следования за потоком ответа, сохранения позиции при чтении истории и перехода к сообщениям без скачков. | `scroll-container`, `fade-scroller` |
| [Trace](https://ui.shadcn.com/docs/components/trace) | P2 | Нет составного журнала действий агента со статусами, раскрытием деталей, вызовами инструментов и выводом. Timeline — основа, но не готовая замена Trace. | `timeline`, `collapsible` |

## Есть частично, в черновиках или внутри сайта

| Компонент | Статус | Что уже есть и чего не хватает |
|---|---|---|
| [Attachment](https://ui.shadcn.com/docs/components/attachment) | Частично | Есть выбор файлов и вложения внутри Prompt Input. Нет отдельной карточки вложения с публичным API, метаданными, прогрессом и состояниями загрузки. Основа: `prompt-input`, `dropzone`. |
| [Code Block](https://ui.shadcn.com/docs/components/code-block) | Только внутри сайта | Внутренний компонент документации с подсветкой и копированием. Не устанавливается из registry; нет публичных частей для заголовка, строк и diff. Стоит выделить существующую основу. Основа: [components/docs/code-block.tsx](../../components/docs/code-block.tsx). |
| [Empty](https://ui.shadcn.com/docs/components/empty) | Черновик | Реализация и demo есть, зарегистрирован только в registry.drafts.json. Нужна проверка и решение о переводе в основной каталог. Основа: `empty`. |
| [Navigation Menu](https://ui.shadcn.com/docs/components/navigation-menu) | Частично | Mega Menu закрывает крупное меню с категориями. Нет лёгкого универсального NavigationMenu из списка независимых триггеров, ссылок и панелей. Основа: `mega-menu`. |
| [Questionnaire](https://ui.shadcn.com/docs/components/questionnaire) | Частично | Есть шаги, поля и выбор вариантов. Нет готовой модели вопросов/ответов с single/multiple choice, свободным ответом, пропуском и итоговой отправкой. Основа: `step-wizard`, `option-picker`, `form`. |

## Соответствия под другими именами

| shadcn | GooseUI | Основание |
|---|---|---|
| Accordion | `details-accordion` | Одиночное и множественное раскрытие на native details. |
| Command | `search-panel` | SearchPanelCommands: команды, группы, фильтрация, Cmd/Ctrl+K и клавиатурная навигация. |
| Input OTP | `otp-input` | Экспортирует InputOTP и части для ячеек кода. |
| Native Select | `select` | Реальный HTML select, стилизация и progressive enhancement. |
| Radio Group | `radio` | Native radio группируются через общий name; отдельного совместимого RadioGroup API нет. |
| Scroll Area | `scroll-container` | Прокрутка и тематизированный scrollbar на native CSS. |

## Рекомендуемая очередь

1. Date Picker: собрать доступное поле/поповер из Calendar и Popover; одна дата, диапазон, формат/локаль, disabled/min/max, закрытие и возврат фокуса.
2. Hover Card: добавить сценарий предпросмотра ссылки/профиля с hover/focus и корректными задержками.
3. Проверить существующий Empty и перевести из черновиков после принятия. Не создавать повторную реализацию.
4. Выделить Code Block из документации в независимый registry-компонент; убрать привязку к сайт-specific toast hook, добавить публичные части и нужные режимы.
5. Добавить лёгкий Navigation Menu, если нужен базовый хедер без структуры Mega Menu.
6. Затем цельный пакет для чат-интерфейсов: Attachment → Bubble/Message → Message Scroller → Marker. Он дополнит уже существующий Prompt Input.
7. Questionnaire и Trace — следующий набор сценариев; Direction/системный RTL — по потребности в RTL-языках.

Приоритеты — оценка полезности и повторного использования текущего кода, не измерение пользовательского спроса и не оценка срока разработки.

## Полная матрица 66 позиций

| shadcn | Наличие в GooseUI | Локальный компонент |
|---|---|---|
| [Accordion](https://ui.shadcn.com/docs/components/accordion) | Есть / аналог | `details-accordion` |
| [Alert](https://ui.shadcn.com/docs/components/alert) | Есть / аналог | `alert` |
| [Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog) | Есть / аналог | `alert-dialog` |
| [Aspect Ratio](https://ui.shadcn.com/docs/components/aspect-ratio) | Есть / аналог | `aspect-ratio` |
| [Attachment](https://ui.shadcn.com/docs/components/attachment) | Частично | `prompt-input`, `dropzone` |
| [Avatar](https://ui.shadcn.com/docs/components/avatar) | Есть / аналог | `avatar` |
| [Badge](https://ui.shadcn.com/docs/components/badge) | Есть / аналог | `badge` |
| [Breadcrumb](https://ui.shadcn.com/docs/components/breadcrumb) | Есть / аналог | `breadcrumb` |
| [Bubble](https://ui.shadcn.com/docs/components/bubble) | Нет | — |
| [Button](https://ui.shadcn.com/docs/components/button) | Есть / аналог | `button` |
| [Button Group](https://ui.shadcn.com/docs/components/button-group) | Есть / аналог | `button-group` |
| [Calendar](https://ui.shadcn.com/docs/components/calendar) | Есть / аналог | `calendar` |
| [Card](https://ui.shadcn.com/docs/components/card) | Есть / аналог | `card` |
| [Carousel](https://ui.shadcn.com/docs/components/carousel) | Есть / аналог | `carousel` |
| [Chart](https://ui.shadcn.com/docs/components/chart) | Есть / аналог | `chart` |
| [Checkbox](https://ui.shadcn.com/docs/components/checkbox) | Есть / аналог | `checkbox` |
| [Code Block](https://ui.shadcn.com/docs/components/code-block) | Только внутри сайта | [components/docs/code-block.tsx](../../components/docs/code-block.tsx) |
| [Collapsible](https://ui.shadcn.com/docs/components/collapsible) | Есть / аналог | `collapsible` |
| [Combobox](https://ui.shadcn.com/docs/components/combobox) | Есть / аналог | `combobox` |
| [Command](https://ui.shadcn.com/docs/components/command) | Есть / аналог | `search-panel` |
| [Context Menu](https://ui.shadcn.com/docs/components/context-menu) | Есть / аналог | `context-menu` |
| [Data Table](https://ui.shadcn.com/docs/components/data-table) | Есть / аналог | `data-table` |
| [Date Picker](https://ui.shadcn.com/docs/components/date-picker) | Нет | — |
| [Dialog](https://ui.shadcn.com/docs/components/dialog) | Есть / аналог | `dialog` |
| [Direction](https://ui.shadcn.com/docs/components/direction) | Нет | — |
| [Drawer](https://ui.shadcn.com/docs/components/drawer) | Есть / аналог | `drawer` |
| [Dropdown Menu](https://ui.shadcn.com/docs/components/dropdown-menu) | Есть / аналог | `dropdown-menu` |
| [Empty](https://ui.shadcn.com/docs/components/empty) | Черновик | `empty` |
| [Field](https://ui.shadcn.com/docs/components/field) | Есть / аналог | `field` |
| [Hover Card](https://ui.shadcn.com/docs/components/hover-card) | Нет | — |
| [Input](https://ui.shadcn.com/docs/components/input) | Есть / аналог | `input` |
| [Input Group](https://ui.shadcn.com/docs/components/input-group) | Есть / аналог | `input-group` |
| [Input OTP](https://ui.shadcn.com/docs/components/input-otp) | Есть / аналог | `otp-input` |
| [Item](https://ui.shadcn.com/docs/components/item) | Есть / аналог | `item` |
| [Kbd](https://ui.shadcn.com/docs/components/kbd) | Есть / аналог | `kbd` |
| [Label](https://ui.shadcn.com/docs/components/label) | Есть / аналог | `label` |
| [Marker](https://ui.shadcn.com/docs/components/marker) | Нет | — |
| [Menubar](https://ui.shadcn.com/docs/components/menubar) | Есть / аналог | `menubar` |
| [Message](https://ui.shadcn.com/docs/components/message) | Нет | — |
| [Message Scroller](https://ui.shadcn.com/docs/components/message-scroller) | Нет | — |
| [Native Select](https://ui.shadcn.com/docs/components/native-select) | Есть / аналог | `select` |
| [Navigation Menu](https://ui.shadcn.com/docs/components/navigation-menu) | Частично | `mega-menu` |
| [Pagination](https://ui.shadcn.com/docs/components/pagination) | Есть / аналог | `pagination` |
| [Popover](https://ui.shadcn.com/docs/components/popover) | Есть / аналог | `popover` |
| [Progress](https://ui.shadcn.com/docs/components/progress) | Есть / аналог | `progress` |
| [Questionnaire](https://ui.shadcn.com/docs/components/questionnaire) | Частично | `step-wizard`, `option-picker`, `form` |
| [Radio Group](https://ui.shadcn.com/docs/components/radio-group) | Есть / аналог | `radio` |
| [Resizable](https://ui.shadcn.com/docs/components/resizable) | Есть / аналог | `resizable` |
| [Scroll Area](https://ui.shadcn.com/docs/components/scroll-area) | Есть / аналог | `scroll-container` |
| [Select](https://ui.shadcn.com/docs/components/select) | Есть / аналог | `select` |
| [Separator](https://ui.shadcn.com/docs/components/separator) | Есть / аналог | `separator` |
| [Sheet](https://ui.shadcn.com/docs/components/sheet) | Есть / аналог | `sheet` |
| [Sidebar](https://ui.shadcn.com/docs/components/sidebar) | Есть / аналог | `sidebar` |
| [Skeleton](https://ui.shadcn.com/docs/components/skeleton) | Есть / аналог | `skeleton` |
| [Slider](https://ui.shadcn.com/docs/components/slider) | Есть / аналог | `slider` |
| [Spinner](https://ui.shadcn.com/docs/components/spinner) | Есть / аналог | `spinner` |
| [Switch](https://ui.shadcn.com/docs/components/switch) | Есть / аналог | `switch` |
| [Table](https://ui.shadcn.com/docs/components/table) | Есть / аналог | `table` |
| [Tabs](https://ui.shadcn.com/docs/components/tabs) | Есть / аналог | `tabs` |
| [Textarea](https://ui.shadcn.com/docs/components/textarea) | Есть / аналог | `textarea` |
| [Toast](https://ui.shadcn.com/docs/components/toast) | Есть / аналог | `toast` |
| [Toggle](https://ui.shadcn.com/docs/components/toggle) | Есть / аналог | `toggle` |
| [Toggle Group](https://ui.shadcn.com/docs/components/toggle-group) | Есть / аналог | `toggle-group` |
| [Tooltip](https://ui.shadcn.com/docs/components/tooltip) | Есть / аналог | `tooltip` |
| [Trace](https://ui.shadcn.com/docs/components/trace) | Нет | — |
| [Typography](https://ui.shadcn.com/docs/components/typography) | Есть / аналог | `typography` |

## Дополнительно

- `form` уже есть в основном registry. Sonner как конкретная зависимость не обязателен: сценарий уведомлений покрывает `toast`. Их отсутствие в текущем списке тем документации не делает их отсутствующими у нас.
- Не требуется делать дубликаты Accordion, Command, Radio Group, Input OTP, Native Select и Scroll Area ради совпадения имени. Сначала нужны понятные перекрёстные ссылки и примеры в документации.
- Наличие компонента в registry не равно опубликованности в 21st.dev; эти статусы здесь не смешиваются.
