/**
 * What the check knows. `use` holds registry names, the first one is the main advice.
 * Texts are for the owner of the screen, not for a developer.
 */
export const rules = {
  "raw-error": {
    use: ["alert", "details-accordion"],
    ru: ["Ошибка показана как в журнале программы", "Из такого текста не понять, что случилось и надо ли что-то делать.", "Написать одной фразой, что сломалось и что будет дальше. Исходный текст оставить под раскрытием."],
    en: ["An error is shown the way the program logged it", "It does not tell what happened or whether anything has to be done.", "Say in one sentence what broke and what happens next. Keep the original text folded."],
  },
  "broken-value": {
    use: ["empty"],
    ru: ["Вместо значения показано undefined или NaN", "Это видит посетитель, и доверие к остальным числам пропадает.", "Проверить данные до вывода. Если их нет, так и написать."],
    en: ["undefined or NaN instead of a value", "Visitors see it and stop trusting the other numbers.", "Check the data before printing it. If there is none, say so."],
  },
  "columns-cut": {
    use: ["table", "data-table"],
    ru: ["Таблица обрезана, и этого не видно", "За правым краем остались столбцы, а страница об этом молчит. Кажется, что видно всё.", "Показать у края, что таблица прокручивается. На телефоне оставить главные столбцы, остальное убрать под строку."],
    en: ["The table is cut off and nothing shows it", "Some columns are past the right edge and the page does not say so. It looks complete.", "Show at the edge that the table scrolls. On a phone keep the main columns and move the rest under the row."],
  },
  "columns-dropped": {
    use: ["item", "details-accordion"],
    ru: ["На телефоне пропадают столбцы", "На компьютере они есть, а здесь о них ни слова.", "Показать их под строкой или в раскрытии, хотя бы главные."],
    en: ["Columns disappear on a phone", "They exist on a desktop and nothing here mentions them.", "Show them under the row or in a disclosure, at least the main ones."],
  },
  "text-cut": {
    use: ["fade-scroller", "code-block"],
    ru: ["Текст уходит за край", "Конец строки не прочитать: его срезало, и ничто не подсказывает, что там есть ещё.", "Дать тексту переноситься, а блоку сужаться вместе с экраном. Длинное техническое значение убрать под раскрытие."],
    en: ["Text runs past the edge", "The end of the line is cut and nothing hints that there is more.", "Let the text wrap and the block shrink with the screen. Fold long technical values."],
  },
  sideways: {
    use: ["adaptive-grid", "fade-scroller"],
    ru: ["Страница ездит вбок", "Что-то шире экрана, и при прокрутке сдвигается всё.", "Найти самый широкий блок и дать ему перенос или свою прокрутку."],
    en: ["The page scrolls sideways", "Something is wider than the screen and everything shifts while scrolling.", "Find the widest block and let it wrap or scroll on its own."],
  },
  "stale-data": {
    use: ["alert", "relative-time"],
    ru: ["Данные устарели, а выглядят как свежие", "Решение примут по старым числам: пометка мелкая, сами числа обычные.", "Сказать сверху, с какого дня данных нет и почему. Старые числа приглушить."],
    en: ["The data is old but looks fresh", "People will decide by old numbers: the mark is small and the numbers look normal.", "Say at the top since when there is no data and why. Mute the old numbers."],
  },
  "alarm-below": {
    use: ["alert", "item"],
    ru: ["Важное спрятано ниже первого экрана", "Предупреждение есть, но до него надо долистать.", "Наверху дать короткий список того, что требует внимания, со ссылками на подробности."],
    en: ["Something important is below the first screen", "The warning exists, but one has to scroll to it.", "Put a short list of what needs attention at the top, with links to the details."],
  },
  "home-silent": {
    use: ["alert", "item"],
    ru: ["Первый экран молчит о проблемах", "На других экранах есть предупреждения, а здесь о них ни слова.", "Собрать предупреждения со всех экранов в один список на первом."],
    en: ["The first screen is silent about problems", "Other screens show warnings, this one does not mention them.", "Collect the warnings of all screens in one list here."],
  },
  "control-without-name": {
    use: ["button"],
    ru: ["Кнопка без названия", "Программа, которая читает экран вслух, скажет «кнопка» и больше ничего.", "Дать кнопке подпись или aria-label."],
    en: ["A button without a name", "A screen reader will say “button” and nothing else.", "Give it a label or an aria-label."],
  },
  "page-errors": {
    use: [],
    ru: ["Страница ругается в консоли браузера", "Посетитель этого не видит, но часть страницы может не работать.", "Открыть консоль и разобрать каждую ошибку."],
    en: ["The page reports errors in the console", "Visitors do not see them, but a part of the page may not work.", "Open the console and go through them."],
  },
  "machine-words": {
    use: ["code-block"],
    ru: ["Служебные имена вместо слов", "Они понятны только тому, кто писал программу.", "Подписать обычными словами. Само имя показать рядом мелко или под раскрытием."],
    en: ["Internal names instead of words", "Only the author of the program understands them.", "Label them in plain words. Show the name itself in small print or folded."],
  },
  "bare-number": {
    use: ["item"],
    ru: ["Номер без названия", "По одному номеру не понять, о чём речь и где это искать.", "Написать название и сделать его ссылкой. Номер, если он нужен, поставить после."],
    en: ["A number without a name", "A number alone does not tell what it is or where to find it.", "Write the name and make it a link. Put the number after it if it is needed."],
  },
  "colour-only": {
    use: ["badge", "progress"],
    ru: ["Смысл передан только цветом", "Кто не различает эти цвета, разницы не увидит. Остальным надо помнить, что значит жёлтый.", "Рядом с цветом поставить значок или слово и подписать, где граница."],
    en: ["Colour alone carries the meaning", "Some people cannot tell these colours apart. The rest have to remember what yellow means.", "Add an icon or a word next to the colour and explain the limits."],
  },
  "said-many-times": {
    use: [],
    ru: ["Одно и то же написано в каждой строке", "Повтор занимает место и прячет то, чем строки отличаются.", "Сказать один раз над списком, а в строках оставить отличия."],
    en: ["Every line says the same", "Repetition takes space and hides what is different.", "Say it once above the list and keep only the differences in the lines."],
  },
  "same-table": {
    use: ["data-table", "tabs"],
    ru: ["Одна и та же таблица много раз", "Сравнить строки между собой нельзя: они в разных таблицах.", "Собрать всё в одну таблицу, а то, чем таблицы отличались, сделать столбцом."],
    en: ["The same table many times", "Rows cannot be compared because they are in different tables.", "Make one table and turn the difference between them into a column."],
  },
  "table-without-search": {
    use: ["data-table"],
    ru: ["В длинной таблице нечем искать", "Больше тридцати строк, а сортировки и поиска нет.", "Добавить сортировку по столбцам и поиск или показывать первые строки, а остальное по кнопке."],
    en: ["A long table without search", "More than thirty rows and no sorting or search.", "Add sorting and search, or show the first rows and the rest on demand."],
  },
  "too-long": {
    use: ["toc-scrollspy", "tabs", "details-accordion", "pagination"],
    ru: ["Экран слишком длинный", "До нижних разделов приходится долго листать, а быстрых переходов нет.", "Наверху дать переходы по разделам, длинные списки свернуть."],
    en: ["The screen is too long", "The lower sections take a long scroll and there are no shortcuts.", "Add links to the sections at the top and fold long lists."],
  },
  "text-shortened": {
    use: ["details-accordion", "responsive-hint"],
    ru: ["Текст сокращён, целиком его не открыть", "Конец спрятан за многоточием. На телефоне не поможет и подсказка при наведении.", "Дать строке перенос или кнопку, которая покажет всё."],
    en: ["Shortened text that cannot be opened", "The end is hidden behind an ellipsis. A hover hint does not help on a phone.", "Let the line wrap or add a button that shows everything."],
  },
  "hint-on-hover": {
    use: ["responsive-hint"],
    ru: ["Пояснение видно только под мышкой", "На телефоне навести нечем, и пояснение не прочитать.", "Поставить подсказку, которая открывается и касанием, или написать пояснение рядом."],
    en: ["An explanation only for the mouse", "There is no hover on a phone, so it cannot be read there.", "Use a hint that also opens by touch or write the explanation next to it."],
  },
  "text-wall": {
    use: ["details-accordion", "trace"],
    ru: ["Сплошной текст в списке", "Длинные записи не дают пробежать список глазами.", "Оставить первую фразу, остальное убрать под раскрытие."],
    en: ["Walls of text in a list", "Long entries make the list impossible to scan.", "Keep the first sentence and fold the rest."],
  },
  "column-squeezed": {
    use: ["item", "data-table"],
    ru: ["Столбец сжат в полоску", "Текст идёт по слову в строке, и одна запись занимает пол-экрана.", "На узком экране показать запись карточкой: сверху название, под ним подробности."],
    en: ["A column is squeezed into a strip", "The text goes one word per line and a single entry takes half of the screen.", "On a narrow screen show the entry as a card: the name first, the details under it."],
  },
  "number-wraps": {
    use: ["key-numbers"],
    ru: ["Большое число разорвано на две строки", "Одно число читается как два.", "Сократить единицы или уменьшить шрифт на узком экране и запретить перенос."],
    en: ["A large number breaks into two lines", "One number reads as two.", "Shorten the unit or use a smaller font on narrow screens and forbid wrapping."],
  },
  "icons-without-words": {
    use: ["sidebar", "tooltip"],
    ru: ["Меню из одних значков", "Что за каждым значком, приходится помнить или угадывать.", "Подписать пункты. Если места мало, дать кнопку, которая раскрывает меню со словами."],
    en: ["A menu of icons only", "One has to remember or guess what each icon means.", "Label the items. If space is short, add a button that opens the menu with words."],
  },
  "field-without-label": {
    use: ["field"],
    ru: ["Поле без подписи", "Подсказка внутри поля пропадает, как только начинаешь писать.", "Поставить подпись рядом с полем."],
    en: ["A field without a label", "The hint inside the field disappears as soon as one starts typing.", "Put a label next to the field."],
  },
  "target-too-small": {
    use: ["button"],
    ru: ["Мелкие кнопки рядом друг с другом", "Меньше 24 точек и вплотную к соседней, пальцем легко промахнуться.", "Увеличить кнопку или раздвинуть соседние."],
    en: ["Small buttons next to each other", "Under 24 pixels and close to a neighbour, easy to miss with a finger.", "Make the button larger or move the neighbours apart."],
  },
  "low-contrast": {
    use: [],
    ru: ["Бледный текст", "На солнце или на плохом экране его не прочитать.", "Взять цвет темы с контрастом не ниже 4,5."],
    en: ["Pale text", "It cannot be read in sunlight or on a poor display.", "Use a theme colour with a contrast of at least 4.5."],
  },
  "picture-missing": {
    use: ["avatar", "aspect-ratio"],
    ru: ["Картинка не загрузилась", "На её месте пустая рамка.", "Исправить адрес и показать замену, если картинки нет."],
    en: ["A picture did not load", "There is an empty frame in its place.", "Fix the address and show a fallback when there is no picture."],
  },
  "round-total": {
    use: [],
    ru: ["Подозрительно круглое число", "Ровно 1 000 часто значит, что программа дошла до своего предела и дальше не считала.", "Проверить запрос. Если это предел, посчитать всё или написать «больше 1 000»."],
    en: ["A suspiciously round number", "Exactly 1,000 often means that the program reached its own limit and stopped counting.", "Check the query. If it is a limit, count everything or write “over 1,000”."],
  },
  "mostly-empty": {
    use: ["empty"],
    ru: ["Почти пустые столбцы и блоки", "Пустота читается как «не работает».", "Спрятать то, где сказать нечего. Если пусто по делу, объяснить это одной фразой."],
    en: ["Columns and blocks that are almost empty", "Emptiness reads as “broken”.", "Hide what has nothing to say. If it is empty for a reason, explain it in a sentence."],
  },
  "bar-without-value": {
    use: ["progress", "progress-ring"],
    ru: ["Полоса нарисована вручную", "Программа чтения с экрана её не видит, а в одной библиотеке такие полосы выглядят по-разному.", "Взять готовую полосу: она называет значение и предел."],
    en: ["A hand-made bar", "Screen readers do not see it and such bars differ from page to page.", "Use the ready component, it announces the value and the limit."],
  },
  "system-control": {
    use: ["select", "details-accordion", "date-picker", "slider", "dropzone"],
    ru: ["Системный вид списков и раскрытий", "Браузер рисует их по-своему, и рядом с остальным они выглядят чужими.", "Заменить на компоненты в стиле сайта."],
    en: ["Browser-styled lists and disclosures", "The browser draws them its own way and they look out of place.", "Replace them with components in the style of the site."],
  },
  "foreign-label": {
    use: [],
    ru: ["Подписи на другом языке", "Среди русского текста попадаются английские слова из программы.", "Перевести. Имена и названия оставить."],
    en: ["Labels in another language", "Some labels are not in the language of the page.", "Translate them. Keep names."],
  },
  "iso-date": {
    use: ["relative-time"],
    ru: ["Дата в машинном виде", "2026-12-26 читается дольше обычной записи.", "Писать «26 декабря» или «вчера, 11:05»."],
    en: ["A date in machine format", "2026-12-26 takes longer to read than a normal date.", "Write “26 December” or “yesterday, 11:05”."],
  },
  "line-too-long": {
    use: ["typography"],
    ru: ["Слишком длинная строка", "Когда в строке больше ста знаков, глаз теряет начало следующей.", "Ограничить ширину текста, примерно 70 знаков."],
    en: ["Lines are too long", "Over a hundred characters per line and the eye loses the start of the next one.", "Limit the text to about 70 characters."],
  },
  "text-too-small": {
    use: ["typography"],
    ru: ["Слишком мелкий текст", "Меньше 12 точек читается с усилием, особенно на телефоне.", "Поднять до 12–14."],
    en: ["Text is too small", "Under 12 pixels it takes effort, especially on a phone.", "Raise it to 12–14."],
  },
  "chart-without-words": {
    use: ["chart"],
    ru: ["График без описания", "Кто слушает страницу, а не смотрит на неё, о графике не узнает.", "Подписать график одной фразой и дать числа таблицей."],
    en: ["A chart without a description", "People who listen to the page do not learn about it.", "Describe the chart in a sentence and give the numbers as a table."],
  },
  "no-page-title": {
    use: ["typography"],
    ru: ["У страницы нет главного заголовка", "Непонятно, куда попал, если открыть её по ссылке.", "Поставить один заголовок H1 с названием экрана."],
    en: ["The page has no main heading", "It is unclear where one is after following a link.", "Add one H1 with the name of the screen."],
  },
  "heading-skipped": {
    use: ["typography"],
    ru: ["Заголовки идут не по порядку", "Программа чтения с экрана строит по ним оглавление, и оно выходит с дырой.", "После H2 ставить H3, уровень не пропускать."],
    en: ["Headings skip a level", "Screen readers build an outline from them and it gets a hole.", "Put H3 after H2, do not skip a level."],
  },
}

/** Questions for a person or a model with the screenshots at hand. A program cannot answer them. */
export const questions = {
  ru: [
    "Зачем человек открывает этот экран и отвечает ли на это первый экран?",
    "Что здесь сделать прямо сейчас? Видно ли это без прокрутки?",
    "Не спорят ли надписи друг с другом: наверху «всё работает», а ниже «ошибка»?",
    "Поймёт ли каждое слово и каждое число тот, кто не писал программу?",
    "Отделено ли то, что решает человек, от того, что программа сделает сама?",
    "Подходит ли форма данным: сравнивают в таблице, следят за ходом на графике, выбирают из карточек?",
  ],
  en: [
    "Why does a person open this screen, and does the first view answer it?",
    "What should be done right now? Is it visible without scrolling?",
    "Do the texts contradict each other: “everything works” at the top and “error” below?",
    "Will someone who did not write the program understand every word and number?",
    "Is what the person decides separated from what the program does itself?",
    "Does the form fit the data: tables to compare, charts for progress, cards to choose from?",
  ],
}
