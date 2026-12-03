# Как устроены библиотеки графиков на JS и графики на чистом CSS

Исследование для компонента Chart в GooseUI. Дата: 2 декабря 2026.

## Главное

- Почти вся «математика графика» маленькая и переносится без зависимостей: тики 1/2/5 из d3 занимают 27 строк, monotone-сглаживание около 30 строк, min-max прореживание около 60. Тащить ради этого библиотеку не нужно.
- Подсказка у конкретной точки конкретной серии делается без JS. Проверено в headless Chromium 159: работает и вариант целиком внутри SVG (`:hover` / `:focus-visible` на группе точки), и HTML-слой поверх SVG с CSS anchor positioning, который сам переворачивает подсказку у края окна.
- «Ближайшая точка при движении вдоль оси X» тоже делается без JS, если на сервере нарезать невидимые полосы от середины до середины между соседними X. Так устроен `enableSlices` в Nivo, только там это React.
- JS-остров нужен в четырёх случаях: точек сотни и больше (полосы раздувают HTML), подсказка должна ехать за курсором, навигация стрелками с одной остановкой Tab, зум и выделение диапазона. Для первого случая хватает около 20 строк: бинарный поиск по массиву X и один атрибут `data-active`.
- Из 12 библиотек готовую SVG-строку на сервере без DOM отдают ECharts, Chartist (экспериментально), ApexCharts (через свой DOM-шим) и Nivo (через React). Ни одна не даёт при этом подсказок без клиентского JS. Это свободная ниша для GooseUI.
- По доступности лучший образец не Chart.js и не uPlot (у них в коде пусто), а связка «`role="img"` + автоописание + скрытая таблица + фокусируемые точки». Куски этого есть в visx-a11y, Recharts, ECharts и плагине подсказок Chartist.
- ApexCharts больше не MIT: бесплатно только организациям с оборотом меньше $2M. Код оттуда лучше не копировать.

## Оглавление

1. [Как это делалось](#1-как-это-делалось)
2. [Статьи и доклады про графики на JS](#2-статьи-и-доклады-про-графики-на-js)
3. [Графики на чистом CSS](#3-графики-на-чистом-css)
4. [Разбор исходников](#4-разбор-исходников)
   - [D3](#41-d3-d3-array-d3-scale-d3-shape-d3-delaunay) · [Chart.js](#42-chartjs) · [Recharts](#43-recharts) · [ECharts](#44-apache-echarts--zrender) · [uPlot](#45-uplot) · [ApexCharts](#46-apexcharts) · [Observable Plot](#47-observable-plot) · [visx](#48-visx) · [Nivo](#49-nivo) · [Chartist](#410-chartist) · [Frappe Charts](#411-frappe-charts) · [Charts.css](#412-chartscss)
5. [Сводная таблица](#5-сводная-таблица)
6. [Что взять в GooseUI Chart](#6-что-взять-в-gooseui-chart)
   - [Приёмы с адресами в коде](#61-приёмы-с-адресами-в-коде)
   - [Что делается без JS](#62-что-делается-без-js)
   - [Где нужен JS-остров](#63-где-нужен-js-остров)
   - [Подсказка у точки конкретной серии без JS](#64-подсказка-у-точки-конкретной-серии-без-js)
   - [Порядок работ](#65-порядок-работ)
7. [Чего в отчёте нет и что не проверено](#7-чего-в-отчёте-нет-и-что-не-проверено)

---

## 1. Как это делалось

Исходники лежат в `./libs/<name>` (`git clone --depth 1`), npm-пакеты для замера размеров в `./libs/_npm/<name>/package` (`npm pack --ignore-scripts`, распаковано, ничего не запускалось). Все пути в отчёте даны от корня `chart-research/`.

| Библиотека | Папка | Коммит, дата | Версия в npm |
|---|---|---|---|
| d3-array / d3-scale / d3-shape / d3-delaunay | `libs/d3-*` | 24c015e / 69056cd / 4897863 / ab2aece, ноябрь 2026 | 3.2.5 / 4.0.3 / 3.2.1 |
| Chart.js | `libs/chartjs` | a896869, 2026-11-29 | 4.6.2 |
| Recharts | `libs/recharts` | 54b2012, 2026-12-01 | 3.11.3 |
| Apache ECharts + zrender | `libs/echarts`, `libs/zrender` | 34f4d92, 2026-10-04 / 24f08c7, 2026-11-04 | 6.1.0 |
| uPlot | `libs/uplot` | acff562, 2026-12-02 | 1.6.32 |
| ApexCharts | `libs/apexcharts` | 938ac2b, 2026-12-01 | 8.10.0 |
| Observable Plot | `libs/plot` | 2245188, 2026-11-05 | 0.6.19 |
| visx | `libs/visx` | 485c035, 2026-06-22 | 4.0.0 |
| Nivo | `libs/nivo` | 0dae2c3, 2026-07-21 | 0.99.0 |
| Chartist | `libs/chartist` | 399b175, 2026-11-26 | 2.4.0 |
| Frappe Charts | `libs/frappe-charts` | be86503, 2026-11-23 | 2.3.0 |
| Charts.css | `libs/charts.css` | b06dd4e, 2025-07-21 | 1.2.0 |

Размеры считал сам: `gzip -9 -c <dist-файл> | wc -c`. Где у пакета нет собранного бандла (visx, Nivo), взял число из API bundlephobia и пометил это.

Номера строк относятся к указанным коммитам. Цитаты кода выборочно сверены с файлами через `sed -n`.

Приём с подсказкой без JS проверен в headless Chromium 159 через DevTools Protocol: движение мыши, Tab, чтение `getComputedStyle` и `getBoundingClientRect`. Результаты в [разделе 6.4](#64-подсказка-у-точки-конкретной-серии-без-js).

---

## 2. Статьи и доклады про графики на JS

Каждая ссылка открывалась, содержание сверено. Что не открылось, перечислено в [разделе 7](#7-чего-в-отчёте-нет-и-что-не-проверено).

### Шкалы и тики

**1. d3-array: Ticks.** Документация D3 (Mike Bostock, Observable), год не указан. <https://d3js.org/d3-array/ticks>
Шаг тиков всегда 1, 2 или 5, умноженные на степень десяти. `count` это подсказка, а не обещание: `d3.ticks(1, 9, 5)` вернёт `[2, 4, 6, 8]`. `tickIncrement` для дробного шага возвращает отрицательное обратное число (-2 значит шаг 0.5), чтобы считать тики делением целых и не получать `0.30000000000000004`. `nice(1, 9, 5)` расширяет интервал до `[0, 10]`.

**2. Paul Heckbert, «Nice Numbers for Graph Labels».** Graphics Gems, 1990. <https://raw.githubusercontent.com/erich666/GraphicsGems/master/gems/Label.c>
Первоисточник почти всех алгоритмов из раздела 4. Одна функция `nicenum`: число делится на степень десяти, остаток от 1 до 10 округляется до 1, 2, 5 или 10 (пороги при округлении к ближайшему: 1.5, 3, 7). Сначала «красивым» делается размах, потом шаг `range / (NTICK - 1)`, затем границы оси расширяются до кратных шагу.

**3. Talbot, Lin, Hanrahan, «An Extension of Wilkinson's Algorithm for Positioning Tick Labels on Axes».** InfoVis 2010. <https://vis.stanford.edu/files/2010-TickLabels-InfoVis.pdf>
Тики подбираются оптимизацией: `0.2·simplicity + 0.25·coverage + 0.5·density + 0.05·legibility`. Красивые шаги упорядочены по предпочтению: `Q = [1, 5, 2, 2.5, 4, 3]`. Крайние подписи могут стоять внутри диапазона данных, поэтому ось не раздувается, как у Heckbert. Управляют целевой плотностью подписей, а не их числом, так что при изменении ширины тики добавляются сами.

### Path и сглаживание

**4. d3-shape: Curves.** Документация D3, год не указан. <https://d3js.org/d3-shape/curve>
Справочник по кривым. `curveMonotoneX` сохраняет монотонность: экстремумы только в точках данных. У `curveCatmullRom` параметр alpha: 0 uniform, 0.5 centripetal (по умолчанию, без петель и выбросов), 1 chordal. Кривая описывается интерфейсом из трёх методов `lineStart / point / lineEnd`, поэтому свой тип добавляется без правки генератора линии.

**5. M. Steffen, «A simple method for monotonic interpolation in one dimension».** Astronomy and Astrophysics 239, 1990. <https://articles.adsabs.harvard.edu/pdf/1990A&A...239..443S>
Именно этот метод стоит за `curveMonotoneX` в d3. Наклон в каждой точке выбирается локально по двум соседним отрезкам, так что кривая гладкая (непрерывная первая производная) и не выдумывает колебаний. Малое изменение данных даёт малое изменение кривой. У обычных кубических сплайнов возмущение от одной точки расходится на много интервалов.

**6. Monotone cubic interpolation (Fritsch-Carlson).** Википедия со ссылкой на Fritsch & Carlson, 1980. <https://en.wikipedia.org/wiki/Monotone_cubic_interpolation>
Второй популярный рецепт, он в Chart.js, uPlot, Chartist и ApexCharts. Касательная в точке равна среднему двух соседних секущих, при разных знаках секущих равна 0. Затем проверка: если α² + β² > 9, обе касательные умножаются на 3/√(α² + β²). На странице есть готовая реализация.

### SVG, Canvas, WebGL

**7. ECharts Handbook: Render with SVG or Canvas.** Контрибьюторы ECharts, год не указан. <https://echarts.apache.org/handbook/en/best-practices/canvas-vs-svg/>
Ориентир от авторов: больше примерно 1000 точек, берите Canvas, иначе рендереры взаимозаменяемы. SVG ест меньше памяти и не мылится при масштабировании. С 5.3.0 SVG-рендерер переписан на виртуальный DOM и стал быстрее в 2-10 раз.

**8. «SVG, Canvas, WebGL? Visualization options for the web».** yWorks, 2018. <https://www.yworks.com/blog/svg-canvas-webgl>
Замеры вендора на графе из 10 тыс. узлов и 11 тыс. рёбер: SVG 10 fps, Canvas 11 fps, WebGL 20 fps, оптимизированный статичный WebGL 60 fps. SVG выигрывает по тексту, CSS и экспорту, WebGL плох для текста. Совет: гибрид по уровню детализации.

### Подсказки и hit-testing

**9. Observable Plot: Pointer transform.** Документация Plot, год не указан. <https://github.com/observablehq/plot/blob/main/docs/interactions/pointer.md>
Подсказка устроена как фильтр: метка рисуется только для ближайшей к курсору точки. В `pointerX` расстояние по Y делится на 100, то есть решает X, а Y только разрывает ничьи. `maxRadius` 40 px, дальше ничего не выбирается. Клик закрепляет подсказку, чтобы можно было выделить текст.

**10. d3-delaunay.** Документация D3, год не указан. <https://d3js.org/d3-delaunay/delaunay>
`delaunay.find(x, y, i)` возвращает индекс ближайшей точки. Третий аргумент это точка старта: если передать прошлый результат, поиск при движении мыши почти мгновенный. Методы `render*` без контекста возвращают строку для SVG `d`, то есть ячейки Вороного можно посчитать на сервере.

### Анимация

**11. Mike Bostock, «Path Transitions».** 2012. <https://bost.ocks.org/mike/path/>
Если интерполировать строку `d` бегущего графика, числа сопоставляются по позиции и линия дрожит. Правильно: перерисовать path с новой точкой за правым краем, сдвинуть через `transform: translate` с линейным easing и удалить старую точку. Новую точку прячет clip path.

**12. Chart.js: Animations.** Документация Chart.js, обновлено в ноябре 2026. <https://www.chartjs.org/docs/latest/configuration/animations.html>
Три уровня настройки: общие, по свойствам, по режимам обновления. По умолчанию 1000 мс и `easeOutQuart`. Числа и цвета интерполируются разными интерполяторами. Hover длится 400 мс, resize 0 мс.

### Большие данные

**13. Chart.js: Data Decimation.** Документация Chart.js, обновлено в ноябре 2026. <https://www.chartjs.org/docs/latest/configuration/decimation.html>
Два алгоритма. `min-max` сохраняет пики и оставляет до 4 точек на пиксель, хорош для шумных сигналов. `lttb` режет сильнее и лучше показывает тренд. Порог срабатывания: точек больше, чем 4 ширины canvas.

**14. «MinMaxLTTB: Leveraging MinMax-Preselection to Scale LTTB».** Van Der Donckt и др., 2023. <https://arxiv.org/abs/2305.00332>
LTTB делит ряд на корзины и в каждой оставляет точку, образующую самый большой треугольник с предыдущей выбранной точкой и средним следующей корзины. MinMaxLTTB сначала отбирает минимумы и максимумы, потом запускает LTTB только на них: примерно в 10 раз быстрее при почти той же картинке. Первоисточник LTTB: диссертация Sveinn Steinarsson, University of Iceland, 2013.

**15. uPlot README.** leeoniya. <https://github.com/leeoniya/uPlot>
Замеры автора: 166 650 точек за 25 мс на холодном старте. Скорость куплена отказами: нет анимаций, нет агрегации данных, нет защиты от наложения подписей. Сглаживание есть, но автор его не рекомендует.

### SSR

**16. ECharts Handbook: Server Side Rendering.** Контрибьюторы ECharts, год не указан. <https://echarts.apache.org/handbook/en/how-to/cross-platform/server/>
Самый близкий к задаче GooseUI источник. С 5.3.0 `init(null, null, {renderer: 'svg', ssr: true, width, height})` и `renderToSVGString()` дают SVG-строку. Начальная анимация вшита в SVG как CSS. С 5.5.0 есть клиентский рантайм меньше 4 КБ: он вешает `mouseover / mouseout / click` и отдаёт `seriesIndex` и `dataIndex`. Этого хватает на подсветку и легенду, но не на подсказку, идущую за мышью. В конце таблица из шести вариантов SSR с компромиссами.

### Доступность

**17. Recharts wiki: Recharts and accessibility.** Последняя правка 2024. <https://github.com/recharts/recharts/wiki/Recharts-and-accessibility>
`accessibilityLayer` включён по умолчанию с 3.0. График занимает одну остановку Tab, по точкам ходят стрелками. На контейнере `role="application"`, чтобы JAWS и NVDA перешли в режим форм. В VoiceOver пользователь должен сам выключить QuickNav.

**18. Léonie Watson, «Accessible SVG line graphs».** 2017. <https://tink.uk/accessible-svg-line-graphs/>
Линейный график размечается как таблица прямо в SVG: `g role="table"`, строки `role="row"`, точки `role="cell"` с `title`. Оси и легенда скрыты через `aria-hidden`. JAWS и VoiceOver справляются, NVDA плохо. Вывод автора: одной разметки мало, рядом нужна обычная таблица.

### Ещё полезное (короче)

| Источник | Что там |
|---|---|
| [Chart.js: Performance](https://www.chartjs.org/docs/latest/general/performance.html) | `parsing: false`, `normalized: true`, явные `min`/`max`, OffscreenCanvas в воркере |
| [d3-quadtree](https://d3js.org/d3-quadtree) | `quadtree.find(x, y, radius)` для ближайшей точки в 2D |
| [Chartability](https://chartability.fizz.studio/), Frank Elavsky | 50 эвристик аудита доступности графиков, короткий набор из 14 тестов |
| [Smashing: An Accessibility-First Approach To Chart Visual Design](https://www.smashingmagazine.com/2022/07/accessibility-first-approach-chart-visual-design/), 2022 | контраст графики 3:1, зазоры между соседними заливками вместо контраста оттенков |
| [ECharts Handbook: Aria](https://echarts.apache.org/handbook/en/best-practices/aria/) | автогенерация `aria-label` из заголовка и данных, штриховки для дальтоников |
| [Chart.js: Accessibility](https://www.chartjs.org/docs/latest/general/accessibility.html) | canvas недоступен сам по себе, нужен `role="img"` + `aria-label` или fallback-контент |
| [Recharts 3.0 migration guide](https://github.com/recharts/recharts/wiki/3.0-migration-guide) | состояние переписано, убраны `recharts-scale` и `react-smooth` |
| [Why Plot](https://github.com/observablehq/plot/blob/main/docs/why-plot.md) | метки, шкалы, трансформации; Plot меняет гибкость D3 на скорость |

---

## 3. Графики на чистом CSS

### 3.1. Charts.css

Источники: [Data](https://chartscss.org/components/data/), [Line](https://chartscss.org/charts/line/), [Anatomy](https://chartscss.org/docs/anatomy/), [Tooltips](https://chartscss.org/components/tooltips/), [issue #13 про доступность](https://github.com/ChartsCSS/charts.css/issues/13) (2021-2023), статья автора [How to Make an Area Chart With CSS](https://css-tricks.com/how-to-make-an-area-chart-with-css/) (Rami Yushuvaev, 2020). Разбор кода в [разделе 4.12](#412-chartscss).

- Данные лежат в ячейках обычной `<table class="charts-css bar">`. Размер задаётся числом от 0 до 1 в инлайн-переменной: `<td style="--size: calc(40 / 100)">`. Фреймворк сам умножает на `100%` или `1turn`.
- Для линий каждая ячейка описывает отрезок: `--start` это предыдущее значение, `--end` текущее.
- Без CSS остаётся читаемая таблица. Это главный довод в пользу подхода.
- Ограничения: подсказки только по `:hover` и только для bar и column; pie с одной серией; radial, radar и polar не готовы; числовых подписей оси нет.
- Отдельной страницы про доступность нет (404). В 2021 заголовки прятались через `display: none`, с 1.0.0 используется visually-hidden.

### 3.2. Круговые диаграммы на conic-gradient

- [MDN: conic-gradient()](https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/conic-gradient). Жёсткие границы секторов получаются двойными стопами. Поддержка везде с 2020. MDN отдельно предупреждает: у CSS-картинки нет альтернативного текста, скринридер такой pie не видит.
- [Ana Tudor, Simple Interactive Pie Chart with CSS Variables and Houdini Magic](https://css-tricks.com/simple-interactive-pie-chart-with-css-variables-and-houdini-magic/), 2018. Один элемент, значение в `--p`, радиокнопки переключают его через `:checked`. Зарегистрированное через `@property` свойство плавно анимируется.

```css
.pie {
  background: conic-gradient(#ab3e5b calc(var(--p) * 1%), #ef746f 0%);
  border-radius: 50%;
  transition: --p .5s;
}
```

### 3.3. Столбцы на grid и flex

- [Robin Rendle, Making Charts with CSS](https://css-tricks.com/making-charts-with-css/), 2015. Столбцы из таблицы или списка определений, сетка через `repeating-linear-gradient`, спарклайны из `span`. Замечание про печать: фоновые заливки не печатаются без `print-color-adjust: exact`.
- [Robin Rendle, Making A Bar Chart with CSS Grid](https://css-tricks.com/making-a-bar-chart-with-css-grid/), 2017. Сетка из 100 строк, столбец занимает нужное число строк через `grid-row-start`.

### 3.4. Линии: clip-path, shape()

- `clip-path: polygon()` по отрезку на ячейку: приём Charts.css, статья Yushuvaev выше. Минус виден из формулы: толщина вычитается по вертикали, поэтому крутые отрезки тоньше пологих.
- [Noam Rosenthal, Use shape() for responsive clipping](https://developer.chrome.com/blog/css-shape), 2025, и [MDN: shape()](https://developer.mozilla.org/en-US/docs/Web/CSS/basic-shape/shape). `path()` понимает только пиксели. `shape()` принимает те же команды с процентами, `calc()` и переменными, включая `curve to`. Значит, сглаженную область можно описать в процентах от контейнера без SVG. Поддержка по [caniuse](https://caniuse.com/mdn-css_types_basic-shape_shape): Chrome 135, Safari 18.4, Firefox 148.

### 3.5. Откуда CSS берёт данные

- Рабочий стандарт: `style="--value: 40"`. Работает везде (источники 3.1, 3.2).
- [Bramus, CSS attr() gets an upgrade](https://developer.chrome.com/blog/advanced-attr), 2025, и [MDN: attr()](https://developer.mozilla.org/en-US/docs/Web/CSS/attr). С Chrome 133 `attr(data-value type(<number>), 0)` работает в любом свойстве. По [caniuse](https://caniuse.com/css3-attr) на октябрь 2026: Chrome 133+, Firefox 155+, Safari на macOS с 27.3, iOS Safari не поддерживает. Вывод: рано, оставляем `style`.

### 3.6. Анимация

- [MDN: @property](https://developer.mozilla.org/en-US/docs/Web/CSS/@property). Регистрация типа делает переменную анимируемой. Поддержка во всех браузерах с июля 2024.
- [MDN: animation-timeline: view()](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/view). Анимация привязана к появлению элемента в области прокрутки, без IntersectionObserver. По [caniuse](https://caniuse.com/mdn-css_properties_animation-timeline_view): Chrome 115+, Safari 26+, Firefox 159+. Оборачивать в `@supports (animation-timeline: view())`.
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion). Любую анимацию появления отключать в `reduce`.

### 3.7. Подсказки без JS

- Базовый слой: `:hover`, `:focus-visible`, `:focus-within`, `:has()` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has), везде с декабря 2023).
- [MDN: Using CSS anchor positioning](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning/Using) и [Fallback options](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Try_options_hiding). Точка получает `anchor-name`, подсказка `position-anchor` и `position-area`. `position-try-fallbacks` перечисляет запасные позиции, браузер берёт первую, которая не вылезает за край. По MDN это Baseline с января 2026; по [caniuse](https://caniuse.com/css-anchor-positioning) Chrome 125+, Firefox 147+, Safari 26+.
- [James Stuckey Weber, Taking interest](https://web.dev/articles/taking-interest), 2026, и [MDN: Using interest invokers](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using_interest_invokers). Атрибут `interestfor` на `<a>` или `<button>` открывает popover по наведению или фокусу, с задержками и закрытием по Esc. Работает и на SVG `<a>`. Но по [caniuse](https://caniuse.com/mdn-html_elements_a_interestfor) это только Chromium 142+, поведение на тач-экранах не определено. Годится как надстройка, не как основа.

### 3.8. Доступность таблиц-графиков

- [Adrian Roselli, Tables, CSS Display Properties, and ARIA](https://adrianroselli.com/2018/02/tables-css-display-properties-and-aria.html), 2018, обновлено в 2024. Смена `display` у таблицы раньше стирала её семантику для скринридеров. Исправлено в Chrome 80, Firefox к концу 2022, Safari 17. Проблемным остаётся `display: contents`. Страховка: явные `role="table"`, `row`, `columnheader`, `cell`.
- [MDN: forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors). В режиме принудительных цветов `background-image` без URL сбрасывается, то есть pie на `conic-gradient` и сетка на градиентах исчезают. SVG `fill` и `stroke` заменяются системными цветами. Для SVG-графика это довод «за»: он остаётся видимым, нужно только проверить, что серии различимы не одним цветом.

### 3.9. Новые функции CSS, полезные графикам

| Функция | Зачем | Поддержка (источник) |
|---|---|---|
| `sibling-index()` | номер элемента как число: задержка анимации, выбор цвета серии | Chrome 138, Safari 26.2, Firefox 154 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/sibling-index), [caniuse](https://caniuse.com/mdn-css_types_sibling-index)) |
| `color-mix()` | заливка области и приглушённые серии из `--chart-N` | везде с мая 2023 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix)) |
| `sin()` / `cos()` | радиальные раскладки, подписи секторов | везде с марта 2023 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sin)) |
| `if()` | условные значения по `style(--x: …)` | Chrome 137+, Safari 27.3+, Firefox и iOS нет ([caniuse](https://caniuse.com/css-if)) |

### Вывод по CSS-графикам

Чистый CSS хорош для столбцов, полос прогресса, спарклайнов и простого donut. Для линий с осями, тиками и сглаживанием он проигрывает серверному SVG: нет числовой оси, нет нормального path, pie невидим для скринридеров и пропадает в forced-colors. Текущий выбор GooseUI (SVG с сервера) верный. Из CSS-мира стоит забрать не рисование, а управление: переменные для темы и данных, `:has()`, anchor positioning, `@property`, scroll-driven появление.

---

## 4. Разбор исходников

В каждом подразделе одни и те же пункты: тики, линия, чем рисует, подсказка и hit-testing, анимация, доступность, сервер.

### 4.1. D3 (d3-array, d3-scale, d3-shape, d3-delaunay)

**Тики.** Весь алгоритм в `libs/d3-array/src/ticks.js:1-27`. Сырой шаг `(stop - start) / count` раскладывается на степень десяти и остаток. Остаток сравнивается с √50, √10 и √2 (геометрические середины между 1, 2, 5, 10) и превращается в множитель 10, 5, 2 или 1. Для шага меньше единицы хранится обратная величина, и тики считаются делением целых: так нет мусора в дробях.

```js
// libs/d3-array/src/ticks.js:1-9
const e10 = Math.sqrt(50),
    e5 = Math.sqrt(10),
    e2 = Math.sqrt(2);

function tickSpec(start, stop, count) {
  const step = (stop - start) / Math.max(0, count),
      power = Math.floor(Math.log10(step)),
      error = step / Math.pow(10, power),
      factor = error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1;
```

`scale.nice()` в `libs/d3-scale/src/linear.js:19-55` округляет края домена до кратных шагу и повторяет до 10 раз, потому что расширенный домен может сменить шаг. Точность формата подписей выводится из шага: `libs/d3-scale/src/tickFormat.js:4-29`.

**Линия.** `line()` в `libs/d3-shape/src/line.js:17-35` идёт по данным и кормит точками объект кривой. Пропуски (`defined`) режут линию на сегменты. Кривая пишет либо в Canvas-контекст, либо в строку path с округлением до 3 знаков (`libs/d3-shape/src/path.js:3-18`).

Monotone по Steffen, `libs/d3-shape/src/curve/monotone.js:9-34`. Наклон в точке: ноль при смене знака соседних секущих, иначе минимум из их модулей и половины взвешенного среднего. Контрольные точки Безье стоят на трети шага по X.

```js
// libs/d3-shape/src/curve/monotone.js:9-16
function slope3(that, x2, y2) {
  var h0 = that._x1 - that._x0,
      h1 = x2 - that._x1,
      s0 = (that._y1 - that._y0) / (h0 || h1 < 0 && -0),
      s1 = (y2 - that._y1) / (h1 || h0 < 0 && -0),
      p = (s0 * h1 + s1 * h0) / (h0 + h1);
  return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
}
```

Остальные кривые: Catmull-Rom с alpha 0.5 (`curve/catmullRom.js:4-25, 57-61, 88`), cardinal с `k = (1 - tension) / 6` (`curve/cardinal.js:1-15`), basis, natural (прогонка, `curve/natural.js:45-61`), bump, step.

**Чем рисует.** Ничем. Это генераторы: строка для SVG или вызовы Canvas-контекста.

**Hit-testing.** По одной оси: `bisector().center`, бинарный поиск плюс сравнение двух соседей.

```js
// libs/d3-array/src/bisector.js:46-49
  function center(a, x, lo = 0, hi = a.length) {
    const i = left(a, x, lo, hi - 1);
    return i > lo && delta(a[i - 1], x) > -delta(a[i], x) ? i - 1 : i;
  }
```

В 2D: `Delaunay.find(x, y, i)`, жадный спуск по триангуляции от стартовой точки (`libs/d3-delaunay/src/delaunay.js:131-162`). Ячейки Вороного как path: `libs/d3-delaunay/src/voronoi.js:111`.

**Анимация, доступность.** Нет ни того, ни другого. Grep по `aria`, `role`, `tabindex` в `src` пуст.

**Сервер.** Да: чистые функции без DOM. Лицензия ISC.

### 4.2. Chart.js

**Тики.** Классический nice number с округлением вверх: `libs/chartjs/src/helpers/helpers.math.ts:28-35`. Генерация в `libs/chartjs/src/scales/scale.linearbase.js:42-187`. Лимит по умолчанию 11 тиков (`:255-281`) и не чаще одного на 40 px или высоту строки (`libs/chartjs/src/scales/scale.linear.js:33-40`).

```ts
// libs/chartjs/src/helpers/helpers.math.ts:28-35
export function niceNum(range: number) {
  const roundedRange = Math.round(range);
  range = almostEquals(range, roundedRange, range / 1000) ? roundedRange : range;
  const niceRange = Math.pow(10, Math.floor(log10(range)));
  const fraction = range / niceRange;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * niceRange;
}
```

**Линия.** Два сглаживания в `libs/chartjs/src/helpers/helpers.curve.ts`. Bezier с `tension` (`:12-52`): контрольные точки лежат на прямой, параллельной хорде «предыдущая-следующая», отступ пропорционален tension и доле длины соседнего отрезка. Monotone по Fritsch-Carlson (`:57-155`). `capBezierPoints` (`:161-181`) зажимает контрольные точки в область графика.

```ts
// libs/chartjs/src/helpers/helpers.curve.ts:42-51
  return {
    previous: {
      x: current.x - fa * (next.x - previous.x),
      y: current.y - fa * (next.y - previous.y)
    },
    next: {
      x: current.x + fb * (next.x - previous.x),
      y: current.y + fb * (next.y - previous.y)
    }
  };
```

**Чем рисует.** Canvas 2D. Путь линии кэшируется в `Path2D` (`libs/chartjs/src/elements/element.line.ts:219-253`).

**Подсказка.** Режимы `index`, `nearest`, `point`, `x`, `y` в `libs/chartjs/src/core/core.interaction.ts:341-463`. Если данные отсортированы, диапазон сужается бинарным поиском (`:45-87`), иначе перебор. Внутри диапазона берётся минимум расстояния, ничьи возвращаются все.

```ts
// libs/chartjs/src/core/core.interaction.ts:249-257
  function addItem(distance: number, element: InteractionElement, datasetIndex: number, index: number) {
    if (distance < minDistance) {
      items = [{element, datasetIndex, index}];
      minDistance = distance;
    } else if (distance === minDistance) {
      // Can have multiple items at the same distance in which case we sort by size
      items.push({element, datasetIndex, index});
    }
  }
```

Подсказка рисуется на том же canvas, выравнивание и зажим в границы: `libs/chartjs/src/plugins/plugin.tooltip.js:259-365`. HTML-подсказка возможна через колбэк `external` (`:744-746`).

**Анимация.** Один общий rAF-цикл: `libs/chartjs/src/core/core.animator.js:38-107`. 1000 мс и `easeOutQuart` по умолчанию (`core.animations.defaults.ts:9-10`).

**Большие данные.** Плагин decimation: LTTB (`libs/chartjs/src/plugins/plugin.decimation.js:3-80`) и min-max по пиксельным колонкам (`:82-154`), порог 4 ширины. Плюс автоматическое слияние точек с одинаковым целым X при рисовании (`element.line.ts:126-191`).

**Доступность.** В коде ничего: grep по `aria-`, `role`, `tabindex` в `src` пуст. Документация (`libs/chartjs/docs/general/accessibility.md:1-39`) оставляет всё пользователю.

**Сервер.** Только с canvas-бэкендом (node-canvas, skia-canvas): `libs/chartjs/docs/getting-started/using-from-node-js.md`. SVG не выдаёт. Лицензия MIT.

### 4.3. Recharts

**Тики.** Свой алгоритм на `decimal.js-light`: `libs/recharts/src/util/scale/getNiceTickValues.ts`. Два варианта шага: старый «кратно 0.05 от порядка» (`:37-56`) и новый `[1, 2, 2.5, 5] × 10^k` (`:72-106`). Полезные правила: если ноль внутри интервала, он обязан быть тиком (`:191-192`); отдельная ветка для `min == max` (`:116-147`).

```ts
// libs/recharts/src/util/scale/getNiceTickValues.ts:77-88 (сокращено на комментарии)
  const NICE_STEPS = [1, 2, 2.5, 5];
  const roughNum = roughStep.toNumber();
  const exponent = Math.floor(new Decimal(roughNum).abs().log(10).toNumber());
  let magnitude = new Decimal(10).pow(exponent);
  const normalized = roughStep.div(magnitude).toNumber();
  let niceIdx = NICE_STEPS.findIndex(s => s >= normalized - 1e-10);
```

Прореживание подписей: `libs/recharts/src/cartesian/getEquidistantTicks.ts:6-81` пробует каждую 1-ю, 2-ю, 3-ю подпись, пока они не перестанут пересекаться. Ширина текста меряется в DOM, поэтому на сервере этот шаг пропускается (`libs/recharts/src/cartesian/getTicks.ts:160-162`).

**Линия.** Целиком d3-shape через `victory-vendor` (`libs/recharts/src/shape/Curve.tsx:6-25, 47-61`). По умолчанию `linear`, `monotone` превращается в `monotoneX` или `monotoneY` по раскладке (`:100-114`).

**Чем рисует.** SVG через React. Подсказка это HTML `div` в портале (`libs/recharts/src/component/Tooltip.tsx:385`).

**Подсказка.** По оси, без Вороного. `calculateActiveTickIndex` линейно перебирает тики и берёт тот, в чей интервал «от середины до середины» попал курсор.

```ts
// libs/recharts/src/util/getActiveCoordinate.ts:188-194
      if (i === 0 && next != null && coordinate <= (curr.coordinate + next.coordinate) / 2) {
        return curr.index;
      }

      if (i === len - 1 && prev != null && coordinate > (curr.coordinate + prev.coordinate) / 2) {
        return curr.index;
      }
```

Позиция: `точка + offset`; если вылезает за viewBox, перекидывается на другую сторону и зажимается (`libs/recharts/src/util/tooltip/translate.ts:45-109`).

**Анимация.** Своя, на rAF (`libs/recharts/src/animation/JavascriptAnimate.tsx:39-90`). Линия «прорисовывается» через `getTotalLength()` и `stroke-dasharray` (`libs/recharts/src/cartesian/Line.tsx:421-423`, `LineDrawShape.tsx:31-33`). Отключается на сервере и при `prefers-reduced-motion` (`JavascriptAnimate.tsx:55`).

**Доступность.** Лучшая среди React-библиотек. `accessibilityLayer` включён по умолчанию (`libs/recharts/src/state/rootPropsSlice.ts:36`). Корневой `<svg>` получает `role="application"` и `tabIndex=0` (`libs/recharts/src/container/RootSurface.tsx:56-67`), `<title>` и `<desc>` (`Surface.tsx:46-47`). Стрелки двигают активный индекс (`libs/recharts/src/state/keyboardEventsMiddleware.ts:84-122`). Подсказка `role="status"` с `aria-live` (`DefaultTooltipContent.tsx:229-234`). Таблицы данных нет.

**Сервер.** Частично. Статичный SVG отрендерится, если заданы фиксированные размеры или `initialDimension`: `ResponsiveContainer` на сервере даёт -1 × -1, и `RootSurface` возвращает null (`RootSurface.tsx:41-43`). Подсказка и клавиатура без JS не работают. Лицензия MIT.

### 4.4. Apache ECharts + zrender

**Тики.** Шаг равен `nice(span / splitNumber)`, splitNumber по умолчанию 5 (`libs/echarts/src/coord/axisNiceTicks.ts:118-150`). Отличие от остальных: в лесенке есть тройка.

```ts
// libs/echarts/src/util/number.ts:637-651
        if (f < 1.5) {
            nf = 1;
        }
        else if (f < 2.5) {
            nf = 2;
        }
        else if (f < 4) {
            nf = 3;
        }
        else if (f < 7) {
            nf = 5;
        }
        else {
            nf = 10;
        }
```

Тики округляются до `precision(step) + 2` знаков (`libs/echarts/src/scale/helper.ts:147-152`).

**Линия.** Всё в `drawSegment`, `libs/echarts/src/chart/line/poly.ts:36-210`. `smooth: true` это коэффициент 0.5. Контрольные точки строятся вдоль вектора «предыдущая-следующая» и делятся пропорционально длинам соседних отрезков, а потом зажимаются в рамку соседних точек, чтобы кривая не вылезала за экстремумы (`:166-190`). Сегменты короче примерно 0.7 px пропускаются (`:80-101`).

```ts
// libs/echarts/src/chart/line/poly.ts:157-164
                        ratioNextSeg = lenNextSeg / (lenNextSeg + lenPrevSeg);

                        cpx1 = x - vx * smooth * (1 - ratioNextSeg);
                        cpy1 = y - vy * smooth * (1 - ratioNextSeg);

                        // cp0 of next segment
                        nextCpx0 = x + vx * smooth * ratioNextSeg;
                        nextCpy0 = y + vy * smooth * ratioNextSeg;
```

**Чем рисует.** Canvas по умолчанию, SVG как подключаемый рендерер (`libs/zrender/src/zrender.ts:108-124`).

**Подсказка.** Для `trigger: 'axis'` координата мыши переводится в значение оси, затем для каждой серии линейный перебор всех точек, бинарного поиска нет (`libs/echarts/src/model/Series.ts:472-520`).

```ts
// libs/echarts/src/model/Series.ts:505-514
                if (dist < minDist
                    || (dist === minDist && diff >= 0 && minDiff < 0)
                ) {
                    minDist = dist;
                    minDiff = diff;
                    nearestIndicesLen = 0;
                }
                if (diff === minDiff) {
                    nearestIndices[nearestIndicesLen++] = idx;
                }
```

Подсказка это HTML-div, двигается через `transform`. Позиция: курсор + 20 px, переворот у правого и нижнего края (`libs/echarts/src/component/tooltip/TooltipView.ts:1117-1148`), при `confine` жёсткий зажим (`:1150-1166`).

**Анимация.** Свой rAF-цикл в zrender (`libs/zrender/src/animation/Animation.ts:168-181`). Появление линии сделано хитро: анимируется прямоугольник обрезки, а не path (`libs/echarts/src/chart/line/LineView.ts:510-567`). В SVG-строке анимации превращаются в CSS keyframes (`libs/zrender/src/svg/cssAnimation.ts:73-113`).

**Большие данные.** `sampling`: average, max, min, lttb, minmax (`libs/echarts/src/processor/dataSample.ts:83-120`, LTTB в `libs/echarts/src/data/DataStore.ts:870-962`). Progressive rendering порциями, только на canvas (`libs/echarts/src/core/Scheduler.ts:240-251`).

**Доступность.** `role="img"` и автоописание в `aria-label`: заголовок, число серий, тип и имя каждой, первые 10 точек (`libs/echarts/src/visual/aria.ts:153-246`, шаблоны фраз в `libs/echarts/src/i18n/langEN.ts:112-143`). Штриховки поверх цвета для дальтоников (`aria.ts:65-136`). Клавиатуры нет. В SSR описание не ставится вовсе, в коде `// TODO: support for SSR` (`aria.ts:138-143`).

**Сервер.** Да: `echarts.init(null, null, {renderer: 'svg', ssr: true})` и `renderToSVGString()` (`libs/echarts/src/core/echarts.ts:940-952`). В элементы пишутся индексы серии и точки для гидратации (`:555-569`), лёгкий клиент в `libs/echarts/ssr/client/src/index.ts:42-70`. Лицензия Apache-2.0 (zrender BSD-3-Clause).

### 4.5. uPlot

**Тики.** Таблица заранее сгенерированных шагов с множителями 1, 2, 2.5, 5 (`libs/uplot/src/opts.js:56-67`). Берётся первый шаг, который даёт не меньше `minSpace` пикселей между тиками: 50 px для X, 30 px для Y. Понятия «число тиков» нет вообще.

```js
// libs/uplot/src/uPlot.js:270-280
	let incrIdx = closestIdx((minSpace / dim) * delta, incrs);

	do {
		let foundIncr = incrs[incrIdx];
		let foundSpace = dim * foundIncr / delta;

		if (foundSpace >= minSpace && foundIncr > minIncr)
			return [foundIncr, foundSpace];
	} while (++incrIdx < incrs.length);

	return [0, 0];
```

**Линия.** Строители путей в `libs/uplot/src/paths/`: linear, stepped, bars, monotoneCubic (Fritsch-Carlson, `monotoneCubic.js:9-66`), centripetal Catmull-Rom (`catmullRomCentrip.js:17-125`).

```js
// libs/uplot/src/paths/monotoneCubic.js:52-62
		for (let i = 0; i < n - 1; i++) {
			bezierCurveTo(
				path,
				xs[i] + dxs[i] / 3,
				ys[i] + ms[i] * dxs[i] / 3,
				xs[i + 1] - dxs[i] / 3,
				ys[i + 1] - ms[i + 1] * dxs[i] / 3,
				xs[i + 1],
				ys[i + 1],
			);
		}
```

**Чем рисует.** Canvas 2D. Курсор, точки наведения и легенда это DOM-элементы поверх canvas.

**Подсказка.** Бинарный поиск по отсортированному X. Это весь hit-testing.

```js
// libs/uplot/src/utils.js:8-20
	while (hi - lo > 1) {
		let mid = bitwise ? (lo + hi) >>> 1 : lo + floor((hi - lo) / 2);

		if (arr[mid] < num)
			lo = mid;
		else
			hi = mid;
	}

	if (num - arr[lo] <= arr[hi] - num)
		return lo;

	return hi;
```

Для каждой серии индекс перешагивает через `null` к ближайшему непустому соседу, а при заданном `hover.prox` точка дальше порога в пикселях отбрасывается (`libs/uplot/src/uPlot.js:1264-1333`). Легенда собрана как `<table>` (`libs/uplot/src/legend-dom-template.js:45`).

**Анимация.** Нет принципиально (`libs/uplot/README.md:46`).

**Большие данные.** Встроено в построение линии: если точек не меньше 4 ширин, каждая пиксельная колонка сворачивается во вход, минимум, максимум и выход (`libs/uplot/src/paths/linear.js:42-107`).

**Доступность.** Нет: grep по `aria`, `role`, `tabindex`, `keydown` в `src` пуст.

**Сервер.** Нет, нужен DOM и Canvas. Лицензия MIT.

### 4.6. ApexCharts

**Тики.** `niceScale` в `libs/apexcharts/src/modules/Scales.js:44-452`. Число тиков берётся от высоты: `(svgHeight - 100) / 15`, затем из таблицы значений с большим числом делителей (2, 4, 6, 12). Шаг всегда округляется вверх через таблицу `[1, 1, 2, 5, 5, 5, 10, …]` (`:154-165`). Если `min / range < 0.15`, ось привязывается к нулю (`:139-148`).

**Линия.** `smooth` это Безье с горизонтальными касательными на 0.35 шага (`libs/apexcharts/src/charts/Line.js:1863-1866`). `monotoneCubic` это вшитая сторонняя реализация Fritsch-Carlson (`libs/apexcharts/src/libs/monotone-cubic.js:32-187`).

```js
// libs/apexcharts/src/charts/Line.js:1863-1866
        const toPoint = (ax, ay, bx, by) => {
          const l = (bx - ax) * 0.35
          return graphics.curve(ax + l, ay, bx - l, by, bx, by)
        }
```

**Чем рисует.** SVG своим слоем, canvas включается автоматически от 8000 меток (`libs/apexcharts/src/modules/RendererController.js:109-124`).

**Подсказка.** На категориальной оси индекс считается за O(1): `round(hoverX / (gridWidth / (n - 1)))` (`libs/apexcharts/src/modules/tooltip/Utils.js:222-266`). На числовой оси линейный перебор по `|dx|`, а серия выбирается по расстоянию до отрезка (`:382-497`). Подсказка HTML, ставится справа от точки, в правой половине графика слева, затем зажим (`libs/apexcharts/src/modules/tooltip/Position.js:610-795`).

```js
// libs/apexcharts/src/modules/tooltip/Utils.js:389-396
        for (let j = 0; j < len; j++) {
          if (!isPoint(xArr, yArr, j)) continue
          const distX = Math.abs(hoverX - xArr[j])
          if (distX < bucketDistX) {
            bucketDistX = distX
            closestPointIndex = j
          }
        }
```

**Анимация.** Свой rAF-раннер с морфингом path (`libs/apexcharts/src/svg/SVGAnimation.js:225-269`, `PathMorphing.js:510-647`).

**Доступность.** Включена по умолчанию: `role`, `aria-label`, `<desc>`, live-region для объявлений, стрелки и Escape (`libs/apexcharts/src/modules/Core.js:125-167`, `libs/apexcharts/src/modules/accessibility/KeyboardNavigation.js:241-330`).

**Сервер.** Да, `ApexCharts.renderToString(options)` через собственный DOM-шим (`libs/apexcharts/src/ssr/index.js:23`, `SSRRenderer.js:33`). Легенда в строку не попадает, она HTML.

**Лицензия.** Не MIT. Двойная модель: бесплатная Community только при обороте меньше $2M, запрет на использование в конкурирующих библиотеках графиков (`libs/apexcharts/LICENSE.md:3-35`). Для GooseUI это значит: читать можно, копировать код нельзя.

### 4.7. Observable Plot

**Тики.** Своих нет, всё через d3. Интересно другое: число тиков выводится из размера в пикселях, 80 px на тик по X и 35 px по Y (`libs/plot/src/marks/axis.js:561`).

```js
// libs/plot/src/marks/axis.js:653-656
function inferTickCount(scale, tickSpacing) {
  const [min, max] = extent(scale.range());
  return (max - min) / tickSpacing;
}
```

**Линия.** `d3.line()` по индексам, разрыв кодируется индексом -1 (`libs/plot/src/marks/line.js:62-71`).

**Чем рисует.** SVG.

**Подсказка.** Полный перебор всех точек на каждое движение указателя. Никаких деревьев. Метрика `(kx·dx)² + (ky·dy)²`; для `pointerX` `ky = 0.01`.

```js
// libs/plot/src/interactions/pointer.js:145-152
        let ii = null;
        let ri = maxRadius * maxRadius;
        for (const j of index) {
          const dx = kpx * (px(j) - xp);
          const dy = kpy * (py(j) - yp);
          const rj = dx * dx + dy * dy;
          if (rj <= ri) (ii = j), (ri = rj);
        }
```

Подсказка (`libs/plot/src/marks/tip.js`) это SVG-группа; сторона выбирается по тому, куда влезает, после замера `getBBox` (`:211-247`). На сервере этот шаг пропускается (`:249-260`).

**Анимация.** Нет.

**Доступность.** Аккуратная разметка без интерактива: `aria-label` и `aria-description` на `<svg>` (`libs/plot/src/plot.js:260-261`), `aria-label` на группе каждой метки, `aria-hidden` на тиках и сетке (`libs/plot/src/marks/axis.js:293-294, 479-480`), обёртка `<figure>` с `<figcaption>` (`plot.js:331-341`). Клавиатуры и таблицы нет.

**Сервер.** Да, но нужен DOM-подобный `document` (JSDOM): `libs/plot/docs/getting-started.md:318-341`. Лицензия ISC.

### 4.8. visx

**Тики, линия.** Тонкие обёртки над d3: `libs/visx/packages/visx-scale/src/utils/getTicks.ts:13-24`, `libs/visx/packages/visx-shape/src/shapes/LinePath.tsx:32-45`. Мелочь, которую стоит забрать: `strokeLinecap="round"`, чтобы одиночная точка между двумя пропусками была видна (`LinePath.tsx:40-42`).

**Чем рисует.** SVG через React, подсказка HTML.

**Подсказка.** По оси: `scale.invert`, `bisector().left`, сравнение двух соседей.

```ts
// libs/visx/packages/visx-xychart/src/utils/findNearestDatumSingleDimension.ts:29-38
    const dataValue = Number(coercedScale.invert(scaledValue));
    const index = bisect(data, dataValue);
    // take the two datum nearest this index, and compute which is closer
    const nearestDatum0 = data[index - 1];
    const nearestDatum1 = data[index];
    nearestDatum =
      !nearestDatum0 ||
      Math.abs(dataValue - accessor(nearestDatum0)) > Math.abs(dataValue - accessor(nearestDatum1))
        ? nearestDatum1
        : nearestDatum0;
```

В 2D диаграмма Вороного строится заново на каждый вызов (`findNearestDatumXY.ts:26-33`). Один прозрачный `<rect>` ловит события, каждая серия сама ищет свою ближайшую точку (`libs/visx/packages/visx-xychart/src/components/XYChart.tsx:206-214`). Переворот у края: `libs/visx/packages/visx-tooltip/src/tooltips/TooltipWithBounds.tsx:35-62`.

**Анимация.** `@react-spring/web`, строка `d` интерполируется через `d3-interpolate-path` (`libs/visx/packages/visx-xychart/src/components/series/private/AnimatedPath.tsx:25-45`). `prefers-reduced-motion` не учитывается.

**Доступность.** В базовых пакетах минимум, но есть отдельный пакет `libs/visx/packages/visx-a11y`, и он самый содержательный из всего, что я видел:
- роли `graphics-document`, `graphics-object`, `graphics-symbol` с подписью «серия, x, y» и порогом, выше которого поточечные подписи отключаются (`src/generators/ariaProps.ts:48-76`);
- таблица-альтернатива строкой HTML с экранированием, `<caption>` и `th scope` (`src/generators/dataTableHTML.ts:7-24`);
- live-region (`src/components/ChartA11yAnnouncer.tsx:31-37`);
- клавиатура: Enter, стрелки, Home, End, Escape (`src/useChartKeyboardNav.ts:58-85`);
- серверный вход без хуков (`src/server.ts:2-10`).

```ts
// libs/visx/packages/visx-a11y/src/generators/dataTableHTML.ts:9-18
  const headerHtml = table.headers
    .map((header) => `<th scope="col">${escapeHtml(header)}</th>`)
    .join('');
  const rowHtml = table.rows
    .map(
      ([xCell, ...yCells]) =>
        `<tr><th scope="row">${escapeHtml(xCell)}</th>${yCells
          .map((cell) => `<td>${escapeHtml(cell)}</td>`)
          .join('')}</tr>`,
    )
```

**Сервер.** Примитивы рендерятся в React на сервере. `XYChart` судя по коду нет: серии регистрируют данные в `useEffect` (`BaseLineSeries.tsx:132-140`). Запуск я не проверял. Лицензия MIT.

### 4.9. Nivo

**Тики, линия.** d3: `scale.nice()` и `scale.ticks(n)` (`libs/nivo/packages/scales/src/ticks.ts:91-150`), кривые по имени (`libs/nivo/packages/core/src/props/curve.js:23-42`).

**Чем рисует.** SVG и отдельный Canvas-вариант каждого графика (`libs/nivo/packages/line/src/LineCanvas.tsx`).

**Подсказка.** Два режима, и оба поучительны.

`enableSlices: 'x'`: точки группируются по X, для каждой группы строится невидимый прямоугольник от середины до середины между соседями. Попадание определяет сам браузер.

```ts
// libs/nivo/packages/line/src/hooks.ts:143-153
                    const prevSlice = slices[i - 1]
                    const nextSlice = slices[i + 1]

                    let x0
                    if (!prevSlice) x0 = x
                    else x0 = x - (x - prevSlice[0]) / 2

                    let sliceWidth
                    if (!nextSlice) sliceWidth = width - x0
                    else sliceWidth = x - x0 + (nextSlice[0] - x) / 2
```

`useMesh`: `Delaunay.from(points)` и `delaunay.find(x, y)` с необязательным радиусом (`libs/nivo/packages/voronoi/src/hooks.ts:182-193`).

Позиция подсказки: якорь и отступ 14 px. От края защищает только выбор стороны по половине контейнера (`libs/nivo/packages/tooltip/src/hooks.ts:50-53`), зажима нет.

**Анимация.** `@react-spring/web`, path интерполируется как строка (`libs/nivo/packages/core/src/hooks/useAnimatedPath.js:16-31`).

**Доступность.** `role="img"`, `aria-label`, `aria-labelledby`, `aria-describedby` на `<svg>` (`libs/nivo/packages/core/src/components/SvgWrapper.js:28-33`). Фокусируемые столбцы и точки с `aria-label` по флагу `isFocusable`, по умолчанию выключено (`libs/nivo/packages/bar/src/BarItem.tsx:89-101`). Стрелок и таблицы нет.

**Сервер.** Да для SVG-вариантов: пакет `static` рендерит через `renderToStaticMarkup` (`libs/nivo/packages/static/src/renderer.ts:31-36`). Подсказки без JS не работают. Лицензия MIT.

### 4.10. Chartist

В `libs/chartist` сейчас монорепо версии 2.x, ядро в `packages/chartist/src/`.

**Тики.** Не 1/2/5, а степень десяти с делением пополам: 10, 5, 2.5, 1.25. Шаг делится, пока между тиками остаётся не меньше `scaleMinSpace` пикселей (20 по умолчанию).

```ts
// libs/chartist/packages/chartist/src/core/data/bounds.ts:67-76
      if (
        scaleUp &&
        projectLength(axisLength, bounds.step, bounds) <= scaleMinSpace
      ) {
        bounds.step *= 2;
      } else if (
        !scaleUp &&
        projectLength(axisLength, bounds.step / 2, bounds) >= scaleMinSpace
      ) {
        bounds.step /= 2;
```

**Линия.** Каталог `libs/chartist/packages/chartist/src/interpolation/`: none, simple, cardinal (`cardinal.ts:43-142`), monotoneCubic (`monotoneCubic.ts:67-171`, это умолчание), step. Путь сериализуется с округлением до 3 знаков (`libs/chartist/packages/chartist/src/svg/SvgPath.ts:402-414`).

**Чем рисует.** SVG. Сначала строится дерево сцены как данные (`chart/toScene.ts:87`), потом оно либо рендерится в DOM, либо сериализуется в строку. Оформление через классы `ct-*`.

**Подсказка.** В ядре нет. В пакете `packages/tooltips` поиска ближайшей точки тоже нет: событие приходит на сам SVG-элемент точки, столбца или сектора. Размещение простое и правильное:

```ts
// libs/chartist/packages/tooltips/src/place.ts:23-33
  const above = anchor.y - offset - size.height;
  const fitsAbove = above >= EDGE;
  const fitsBelow = anchor.y + offset + size.height <= viewport.height - EDGE;
  const side = fitsAbove || !fitsBelow ? 'top' : 'bottom';
  const right = viewport.width - EDGE - size.width;
  const x = Math.max(EDGE, Math.min(anchor.x - size.width / 2, right));
  return {
    x,
    y: side === 'top' ? Math.max(EDGE, above) : anchor.y + offset,
    side
  };
```

**Анимация.** SMIL: `<animate>` на каждый атрибут с `calcMode="spline"` (`libs/chartist/packages/chartist/src/svg/animation.ts:274-352`). Отключается при `prefers-reduced-motion` (`live/animations.ts:315-323`).

**Доступность.** Ядро само ролей не ставит. Плагин подсказок даёт каждому значению `role="img"`, `aria-label` и roving tabindex со стрелками (`libs/chartist/packages/tooltips/src/plugin.ts:400-422`, `keyboard.ts:8-84`). Есть тема для дальтоников (`styles/themes/accessible.scss`).

**Сервер.** Да, строка SVG без DOM: `toScene(config, {width, height})` и `renderToString(scene)` (`libs/chartist/packages/chartist/src/server/string.ts:94`). API помечен экспериментальным. В разметке классы без стилей: либо подключать CSS, либо вшивать через `applyStyles`. Лицензия MIT или WTFPL.

### 4.11. Frappe Charts

**Тики.** Самый короткий вариант из всех, цель всегда 5 интервалов. Полезная деталь: при данных разных знаков шаг считается от нуля в обе стороны, так что ноль всегда на тике (`libs/frappe-charts/src/js/utils/intervals.js:79-125`).

```js
// libs/frappe-charts/src/js/utils/intervals.js:26-34
const NICE_STEPS = [1, 2, 2.5, 5, 10];
const TARGET_INTERVALS = 5;

function getNiceStep(range) {
	let roughStep = range / TARGET_INTERVALS;
	let magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
	let niceStep = NICE_STEPS.find(step => step * magnitude >= roughStep);
	return niceStep * magnitude;
}
```

**Линия.** Безье с фиксированным коэффициентом 0.2 вдоль вектора «предыдущая-следующая» (`libs/frappe-charts/src/js/utils/draw-utils.js:58-101`). Защиты от перелёта нет: на резких пиках кривая уходит за данные.

**Чем рисует.** SVG через `document.createElementNS`.

**Подсказка.** `mousemove` на контейнере, ближайшая точка только по X линейным перебором (`intervals.js:203-209`). Одна подсказка на все серии. Хорошая деталь: при зажиме у края стрелка подсказки сдвигается через `calc(50% ± delta)` и продолжает указывать на точку (`libs/frappe-charts/src/js/objects/SvgTip.js:100-118`).

**Анимация.** SMIL с подменой: клон SVG с `<animate>` на 250 мс заменяет оригинал (`libs/frappe-charts/src/js/utils/animation.js:14-116`).

**Доступность.** У осевых графиков нет. У donut есть `role="img"` и `aria-label` (`charts/DonutChart.js:135, 168-170`).

**Сервер.** Нет, всё построено на живом DOM. Лицензия MIT.

### 4.12. Charts.css

**Оси и сетка.** Тиков и числовых подписей нет. Значения в диапазон 0..1 приводит автор HTML. Сетка это N равных полос через `linear-gradient`, без привязки к значениям (`libs/charts.css/src/components/_axes.scss:27-46`).

**Столбцы.** `tbody` это flex-строка, `tr` равные колонки, высота `calc(100% * var(--end, var(--size, 1)))` (`libs/charts.css/src/charts/_column.scss:9-41`). Stacked через `flex-direction: column-reverse` (`:171-180`).

**Линия.** Path нет. Каждая ячейка рисует один отрезок: её `::before` обрезан четырёхугольником.

```scss
// libs/charts.css/src/charts/_line.scss:192-198
                clip-path:
                  polygon(
                    0% calc(100% * (1 - var(--#{ $variable-prefix }start, var(--#{ $variable-prefix }end, var(--#{ $variable-prefix }size))))),
                    100% calc(100% * (1 - var(--#{ $variable-prefix }end, var(--#{ $variable-prefix }size)))),
                    100% calc(100% * (1 - var(--#{ $variable-prefix }end, var(--#{ $variable-prefix }size))) - var(--#{ $variable-prefix }line-size)),
                    0% calc(100% * (1 - var(--#{ $variable-prefix }start, var(--#{ $variable-prefix }end, var(--#{ $variable-prefix }size)))) - var(--#{ $variable-prefix }line-size))
                  );
```

**Pie.** `conic-gradient` от `calc(1turn * var(--start))` до `calc(1turn * var(--end))` на каждой ячейке (`libs/charts.css/src/charts/_pie.scss:24-29`).

**Цвета.** `--color-1..10` на корне, назначение по `:nth-of-type(10n + i)`, переопределение через `--color` (`libs/charts.css/src/components/_colors.scss:6-20`).

**Подсказка.** Вложенный в ячейку элемент, показ по наведению на родителя. Алгоритма нет, попадание определяет браузер.

```scss
// libs/charts.css/src/components/_tooltips.scss:45-50
  td:hover {
    .tooltip {
      visibility: visible;
      opacity: 1;
    }
  }
```

Слабые места: `:focus` нет, защиты от края нет, а из-за `visibility: hidden` текст подсказки скрыт и от скринридера.

**Анимация.** Нет ни одного `@keyframes`. Только `transition: opacity .3s` у подсказки.

**Доступность.** Опора на семантику таблицы: `<caption>`, `th scope` (`libs/charts.css/README.md:63-76`). Но всем табличным элементам ставится `display: block` (`libs/charts.css/src/components/_wrapper.scss:68-80`), и ролей в компенсацию нет. Скрываемые элементы прячутся visually-hidden миксином, а не `display: none` (`libs/charts.css/src/general/_mixins.scss:4-15`). `print-color-adjust: exact` стоит (`_wrapper.scss:45`).

**Сервер.** Полностью: JS в библиотеке нет. Лицензия MIT.

---

## 5. Сводная таблица

### Устройство

| Библиотека | Тики | Сглаживание линии | Рисует | Hit-testing подсказки | Анимация |
|---|---|---|---|---|---|
| D3 | 1/2/5, пороги √2, √10, √50, целочисленные индексы | monotone (Steffen), Catmull-Rom, cardinal, basis, natural, bump | ничем, генератор строки или вызовов Canvas | bisect по X; Delaunay в 2D | нет |
| Chart.js | 1/2/5/10 вверх, лимит 11 и 40 px | Bezier с tension; monotone (Fritsch-Carlson) | Canvas | бинарный поиск по X, затем минимум расстояния | общий rAF-цикл |
| Recharts | 1/2/2.5/5 или кратно 0.05, на decimal.js | d3-shape | SVG (React) | перебор тиков, интервал от середины до середины | свой rAF, `stroke-dasharray` |
| ECharts | 1/2/3/5/10, splitNumber 5 | Bezier с коэффициентом и зажимом в рамку соседей | Canvas или SVG | перебор всех точек по оси | свой rAF; CSS keyframes в SSR |
| uPlot | таблица 1/2/2.5/5, минимум 50/30 px | monotone, centripetal Catmull-Rom | Canvas | бинарный поиск по X | нет |
| ApexCharts | 1/2/5/10 вверх, число тиков от высоты | Bezier 0.35; monotone | SVG, Canvas от 8000 меток | O(1) на категориях, иначе перебор | свой rAF, морфинг path |
| Observable Plot | d3, число от 80/35 px | d3-shape | SVG | перебор, поперечная ось сжата в 100 раз, радиус 40 px | нет |
| visx | d3 | d3-shape | SVG (React) | bisect по X; Вороной в 2D | react-spring |
| Nivo | d3 | d3-shape | SVG или Canvas | невидимые полосы по X; Delaunay mesh | react-spring |
| Chartist | степень десяти пополам, минимум 20 px | monotone, cardinal, simple | SVG | нет поиска, событие на самом элементе | SMIL |
| Frappe Charts | 1/2/2.5/5/10, всегда 5 интервалов | Bezier 0.2 без защиты от перелёта | SVG | перебор по X | SMIL |
| Charts.css | нет | нет | HTML + CSS | `:hover` на ячейке | нет |

### Практика

| Библиотека | Доступность в коде | Сервер без браузера | Без JS | Лицензия | Размер min+gzip |
|---|---|---|---|---|---|
| D3 | нет | да, чистые функции | только как генератор на сервере | ISC | d3 целиком 92.1 КБ; d3-array 6.0, d3-scale 4.9, d3-shape 7.6 ¹ |
| Chart.js | нет | только с node-canvas, картинка | нет | MIT | 71.9 КБ ¹ |
| Recharts | role, tabIndex, стрелки, aria-live, title/desc | статичный SVG при заданных размерах | статичная картинка | MIT | 181.6 КБ UMD без React ¹; 177.5 КБ ² |
| ECharts | role="img", автоописание, штриховки; не в SSR | да, `renderToSVGString()` | статичный SVG с CSS-анимацией | Apache-2.0 | 367.9 КБ полный, 168.9 КБ simple ¹ |
| uPlot | нет | нет | нет | MIT | 22.0 КБ + 0.8 КБ CSS (npm 1.6.32) ¹ ³ |
| ApexCharts | role, desc, live-region, стрелки | да, через DOM-шим | статичный SVG | своя, бесплатно до $2M оборота | 282.7 КБ ¹ |
| Observable Plot | aria-label, aria-hidden, figure | да, с JSDOM | статичный SVG | ISC | 69.5 КБ без d3 ¹; 126.9 КБ с d3 ² |
| visx | в пакете `@visx/a11y`: роли, таблица, клавиатура | примитивы да, XYChart нет | статичная картинка | MIT | `@visx/xychart` 50.3 КБ ² |
| Nivo | role, aria-label, фокус по флагу | да, пакет `static` | статичный SVG | MIT | `@nivo/line` 96.0 КБ ² |
| Chartist | в плагине подсказок: role, aria-label, стрелки | да, экспериментально | статичный SVG | MIT или WTFPL | 27.4 КБ + 2.0 КБ CSS ¹ |
| Frappe Charts | только у donut | нет | нет | MIT | 27.8 КБ + 1.5 КБ CSS ¹ |
| Charts.css | семантика таблицы, но `display: block` без ролей | да | да, полностью | MIT | 5.8 КБ ¹ |

¹ Мой замер: `gzip -9 -c libs/_npm/<name>/package/dist/<файл> | wc -c`. Файлы: `d3.min.js`, `chart.umd.min.js`, `umd/Recharts.js`, `echarts.min.js` и `echarts.simple.min.js`, `uPlot.iife.min.js`, `apexcharts.min.js`, `plot.umd.min.js`, chartist `index.min.js`, `frappe-charts.umd.js`, `charts.min.css`.
² API bundlephobia на 2 декабря 2026, с зависимостями, без React.
³ В репозитории на HEAD `dist/uPlot.iife.min.js` уже 33.6 КБ gzip: туда добавлены подсказка и легенда-таблица.

---

## 6. Что взять в GooseUI Chart

### 6.1. Приёмы с адресами в коде

| № | Приём | У кого подсмотрено | Нужен ли JS |
|---|---|---|---|
| 1 | Тики 1/2/5 через целые индексы, без мусора в дробях | d3: `libs/d3-array/src/ticks.js:5-27` | нет |
| 2 | Число тиков от размера: около 80 px на тик по X и 35 px по Y. Поскольку сервер не знает ширину, считать от ширины viewBox | Plot: `libs/plot/src/marks/axis.js:561, 653-656`; uPlot: `libs/uplot/src/uPlot.js:264-281` | нет |
| 3 | `nice` для домена: округлить края до кратных шагу, пересчитать шаг, повторить до стабилизации | d3: `libs/d3-scale/src/linear.js:19-55` | нет |
| 4 | Ноль обязан быть тиком, если он внутри домена; привязка к нулю, если `min / range < 0.15`; отдельная ветка для `min == max` | Recharts: `getNiceTickValues.ts:116-147, 191-192`; ApexCharts: `Scales.js:139-148` (только идея); Frappe: `intervals.js:79-125` | нет |
| 5 | Точность подписей тиков выводить из шага | d3: `libs/d3-scale/src/tickFormat.js:4-29`; ECharts: `libs/echarts/src/scale/helper.ts:147-152` | нет |
| 6 | Сглаживание по умолчанию monotone (Steffen): без выбросов за данные, один проход, около 30 строк | d3: `libs/d3-shape/src/curve/monotone.js:9-34` | нет |
| 7 | Пропуски режут линию на сегменты; `stroke-linecap: round`, чтобы одиночная точка была видна; координаты в `d` до 3 знаков | d3: `line.js:26-32`, `path.js:3-18`; visx: `LinePath.tsx:40-42`; Chartist: `SvgPath.ts:402-414` | нет |
| 8 | Min-max прореживание на сервере: если точек больше 4 ширин, оставить в пиксельной колонке вход, минимум, максимум, выход. LTTB как второй режим | uPlot: `libs/uplot/src/paths/linear.js:42-107`; Chart.js: `plugin.decimation.js:3-154` | нет |
| 9 | Hit-зоны как невидимые полосы от середины до середины между соседними X | Nivo: `libs/nivo/packages/line/src/hooks.ts:133-164`; та же логика перебором в Recharts: `getActiveCoordinate.ts:180-206` | нет |
| 10 | Сторону подсказки выбирать на сервере: точка в правой половине, подсказка слева; у верхнего края, подсказка снизу | Nivo: `libs/nivo/packages/tooltip/src/hooks.ts:50-53`; ApexCharts: `Position.js:659-662` (идея); Chartist: `libs/chartist/packages/tooltips/src/place.ts:23-33` | нет |
| 11 | Подсказка всегда `pointer-events: none`, чтобы не перехватывать наведение соседней зоны | Nivo: `TooltipWrapper.tsx:9-15`; visx: `Tooltip.tsx:36, 44` | нет |
| 12 | Прореживание подписей оси X: каждая N-я, N растёт, пока есть пересечения. Ширину текста оценивать как число символов на среднюю ширину глифа | Recharts: `libs/recharts/src/cartesian/getEquidistantTicks.ts:6-81` | нет |
| 13 | Анимация появления линии через `stroke-dasharray`. С `pathLength="1"` на `<path>` длину мерить не нужно, всё делается в CSS | Recharts: `LineDrawShape.tsx:31-33`; альтернатива с прямоугольником обрезки у ECharts: `LineView.ts:510-567` | нет |
| 14 | Анимации в самой SVG-строке как CSS keyframes, выключать при `prefers-reduced-motion` | zrender: `libs/zrender/src/svg/cssAnimation.ts:73-113`; Chartist: `live/animations.ts:315-323` | нет |
| 15 | Разметка для скринридера: `role="img"` + `aria-label` на `<svg>`, `aria-hidden` на тиках и сетке, `<figure>` с `<figcaption>` | Plot: `plot.js:260-261, 331-341`, `axis.js:293-294, 479-480`; Nivo: `SvgWrapper.js:28-33` | нет |
| 16 | Автоописание графика по шаблону: заголовок, число серий, имена, первые N точек | ECharts: `libs/echarts/src/visual/aria.ts:161-246`, `i18n/langEN.ts:112-143`. Сам ECharts в SSR этого не делает (`aria.ts:138-143`) | нет |
| 17 | Таблица-альтернатива строкой на сервере, visually-hidden, связь через `aria-describedby` | visx: `libs/visx/packages/visx-a11y/src/generators/dataTableHTML.ts:7-24`, `utils/table.ts:6-19`; миксин Charts.css: `_mixins.scss:4-15` | нет |
| 18 | Поточечные подписи «серия, x, y» с порогом по числу точек, чтобы не утопить скринридер | visx: `ariaProps.ts:48-76`; Chartist: `tooltips/src/plugin.ts:400-409` | нет |
| 19 | Палитра по порядку серии через `:nth-of-type` с переопределением одной переменной | Charts.css: `libs/charts.css/src/components/_colors.scss:6-20` | нет |
| 20 | Индексы серии и точки в атрибутах элементов, чтобы остров мог «оживить» серверный SVG без повторного расчёта | ECharts: `libs/echarts/src/core/echarts.ts:555-569`, `ssr/client/src/index.ts:42-70` | остров |
| 21 | Ближайшая точка по X бинарным поиском и порог близости в пикселях | uPlot: `libs/uplot/src/utils.js:2-21`, `uPlot.js:1264-1333`; d3: `bisector.js:46-49` | остров |
| 22 | Поперечная ось сжата в 100 раз: X решает, Y разрывает ничьи между сериями | Plot: `libs/plot/src/interactions/pointer.js:145-152, 190-200` | остров |
| 23 | Одна остановка Tab, стрелки, Home/End, Escape | Recharts: `keyboardEventsMiddleware.ts:84-122`; visx: `useChartKeyboardNav.ts:58-85`; Chartist: `tooltips/src/keyboard.ts:8-84` | остров |
| 24 | При зажиме подсказки у края сдвигать её стрелку, чтобы она продолжала указывать на точку | Frappe: `libs/frappe-charts/src/js/objects/SvgTip.js:100-118` | остров или anchor positioning |

Чего не брать:
- Сглаживание Frappe с фиксированным 0.2 (`draw-utils.js:58-101`): перелетает экстремумы.
- Сетку Charts.css «N равных полос» (`_axes.scss:27-46`): она не привязана к значениям.
- Линию через `clip-path: polygon` по отрезкам (`_line.scss:192-198`): неровная толщина, нет скруглённых стыков.
- Код ApexCharts: лицензия не позволяет.
- `visibility: hidden` для подсказки, как в Charts.css (`_tooltips.scss`): прячет текст от скринридера. Лучше `opacity: 0`.

### 6.2. Что делается без JS

1. **Вся геометрия.** Шкалы, тики, nice, path, сглаживание, прореживание, раскладка подписей считаются на сервере (приёмы 1-8, 12).
2. **Подсказка у точки.** Группа точки с вложенной подсказкой, показ по `:hover` и `:focus-visible`. Подробно в 6.4.
3. **Подсказка «по оси X» со всеми сериями.** Полосы от середины до середины (приём 9): в каждой полосе группа с вертикальной линией, точками всех серий и общей подсказкой. При движении мыши вдоль оси браузер сам переключает `:hover` между полосами. Для курсора это неотличимо от JS-версии, пока X дискретный.
4. **Положение подсказки у края.** Либо сервер выбирает сторону (приём 10), либо HTML-подсказка с `position-try-fallbacks` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Anchor_positioning/Try_options_hiding)). Второй вариант проверен, см. 6.4.
5. **Подсветка серии и приглушение остальных.** `.chart:has(.series-1:hover) .series:not(.series-1) { opacity: .3 }`. `:has()` работает везде с декабря 2023 ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has)). Это моё предложение, в библиотеках такого нет.
6. **Переключение серий в легенде.** Чекбокс в легенде и `.chart:has(#s1:not(:checked)) .series-1 { display: none }`. Ограничение: ось не пересчитается под оставшиеся серии. Тоже моё предложение, не проверялось.
7. **Анимация появления.** `pathLength="1"` + `stroke-dashoffset` для линий, `transform: scaleY()` для столбцов, `@property` для счётчиков и секторов ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@property)). Запуск при прокрутке через `animation-timeline: view()` в `@supports` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline/view)).
8. **Темы.** Цвета из `--chart-1..5`, производные через `color-mix()` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix)). Смена темы не требует перегенерации SVG.
9. **Доступность.** Приёмы 15-18. Клавиатура без JS: `tabindex="0"` на полосах или точках. Это рабочий вариант до пары десятков остановок; дальше нужна либо одна остановка со стрелками (остров), либо только таблица.
10. **Forced colors и печать.** SVG `stroke` и `fill` в forced-colors заменяются системными цветами ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors)), поэтому серии стоит различать ещё и пунктиром или формой маркера. Для печати `print-color-adjust: exact`.

### 6.3. Где нужен JS-остров

| Задача | Почему без JS не выйдет | Размер острова |
|---|---|---|
| Ближайшая точка по X при сотнях и тысячах точек | Полосы работают, но каждая несёт свою подсказку. 1000 точек на 3 серии это тысячи лишних узлов в HTML | около 20 строк: бинарный поиск + один атрибут |
| Подсказка едет за курсором по Y, линия-перекрестие в произвольном месте | CSS не знает координат мыши | те же 20 строк + две CSS-переменные |
| Одна остановка Tab и стрелки | Roving tabindex требует менять атрибуты | 30-40 строк, образец в `libs/chartist/packages/tooltips/src/keyboard.ts:8-84` |
| Зум, выделение диапазона, синхронизация нескольких графиков | Нужны состояние и пересчёт шкал | уже не остров, а клиентский компонент |
| Объявления для скринридера при смене точки (`aria-live`) | Live-region должен меняться | 5 строк поверх первого острова |
| Подгонка числа тиков под реальную ширину | Сервер не знает ширину. Частично решается контейнерными запросами: отдать два набора подписей и прятать лишний | не обязательно |
| Точное прореживание подписей по ширине текста | Сервер не меряет шрифт. Оценка по числу символов обычно достаточна | не обязательно |

Набросок первого острова (не тестировался, идея из `libs/uplot/src/utils.js:2-21` и `libs/echarts/src/core/echarts.ts:555-569`). Сервер кладёт пиксельные X точек в `data-xs`, остров только выбирает индекс, всё остальное делает CSS:

```js
// chart-island.js
for (const el of document.querySelectorAll('[data-chart-xs]')) {
  const svg = el.querySelector('svg'), xs = JSON.parse(el.dataset.chartXs);
  el.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * svg.viewBox.baseVal.width;
    let lo = 0, hi = xs.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; xs[mid] < x ? (lo = mid) : (hi = mid); }
    el.dataset.active = x - xs[lo] <= xs[hi] - x ? lo : hi;   // CSS: [data-active="7"] .slice[data-i="7"] …
    el.style.setProperty('--pointer-x', x);
  });
  el.addEventListener('pointerleave', () => delete el.dataset.active);
}
```

Чтобы не писать правило на каждый индекс, остров может вместо `data-active` на контейнере ставить атрибут прямо на нужную группу. Без острова график остаётся рабочим: полосы и `:hover` никуда не деваются.

### 6.4. Подсказка у точки конкретной серии без JS

Оба варианта ниже проверены в headless Chromium 159: мышь двигалась через DevTools Protocol, результат читался через `getComputedStyle` и `getBoundingClientRect`.

#### Вариант А. Всё внутри SVG

Идея та же, что в Charts.css (`libs/charts.css/src/components/_tooltips.scss:45-50`): подсказка вложена в элемент, на который наводят. Отличия: добавлен фокус, вместо `visibility` используется `opacity`, и слой с зонами наведения идёт последним в документе, потому что `z-index` в SVG не работает.

```html
<svg viewBox="0 0 600 300" role="group" aria-label="Revenue and cost by month">
  <path class="line" stroke="var(--chart-1)" d="M50,200L200,120L350,150L500,60"/>
  <path class="line" stroke="var(--chart-2)" d="M50,220L200,140L350,230L500,180"/>
  <g class="hits">                                  <!-- последним в документе -->
    <g class="pt" tabindex="0" role="img" aria-label="Feb, Revenue: 120">
      <circle class="cell" cx="200" cy="120" r="12"/>
      <circle class="dot" cx="200" cy="120" r="4" fill="var(--chart-1)"/>
      <g class="tip" transform="translate(200 108)">
        <rect x="-45" y="-26" width="90" height="22" rx="4"/>
        <text y="-11" text-anchor="middle">Feb · Revenue 120</text>
      </g>
    </g>
    <!-- …такая же группа на каждую точку каждой серии -->
  </g>
</svg>
```

```css
.pt { outline: none; }
.pt .cell { fill: transparent; pointer-events: all; }
.pt .dot, .pt .tip { opacity: 0; }
.pt .tip { pointer-events: none; }
.pt:hover .dot, .pt:focus-visible .dot,
.pt:hover .tip, .pt:focus-visible .tip { opacity: 1; }
```

Что показала проверка (две серии, точки на одном X с разницей 20 px по Y):

| Действие | Результат |
|---|---|
| Курсор на точке серии 1 | видна только подсказка серии 1 |
| Курсор на точке серии 2 | видна только подсказка серии 2 |
| Курсор между точками, где круги радиусом 12 px перекрываются | побеждает та группа, что позже в документе |
| Tab | фокус переходит на точку, её подсказка видна |

Подсказки не перекрываются точками других серий, потому что в верхнем слое всё, кроме активной группы, прозрачно.

Тонкости:
- **Перекрытие зон.** Чтобы результат не зависел от порядка в документе, вместо кругов можно отдавать прямоугольные ячейки. Для линий с общими X это просто: берём полосу по X из приёма 9 и режем её по горизонтали посередине между соседними по Y значениями серий. Получается точная одномерная диаграмма Вороного в каждой колонке, без зависимостей. Наводить можно куда угодно в области графика, а не целиться в точку. Для scatter с произвольными X честный Вороной считается на сервере через d3-delaunay (`libs/d3-delaunay/src/voronoi.js:111`), так делает Nivo на клиенте (`libs/nivo/packages/voronoi/src/computeMesh.ts:43`).
- **Край графика.** Подсказка в SVG не умеет переворачиваться сама. Сторону выбирает сервер по положению точки (приём 10). Ширину текста приходится оценивать: Plot меряет её в браузере и на сервере этот шаг пропускает (`libs/plot/src/marks/tip.js:249-260`).
- **Масштаб.** Текст подсказки масштабируется вместе с viewBox. На узком экране он мельчает.
- **Число остановок Tab.** По одной на точку. При 5 сериях по 12 точек это 60 нажатий. Выше порога (visx использует такой порог для подписей, `ariaProps.ts:48-50`) фокус лучше оставить на полосах по X, а не на точках.

#### Вариант Б. HTML-слой поверх SVG и anchor positioning

SVG остаётся картинкой. Поверх него лежит список точек, позиции заданы процентами через переменные, как данные в Charts.css. Подсказка это обычный HTML: текст не масштабируется, можно верстать что угодно, а за край её не пускает браузер.

```html
<figure class="chart">
  <svg viewBox="0 0 600 300" aria-hidden="true">…</svg>
  <ol class="pts">
    <li tabindex="0" style="--x:.8333; --y:.2">
      <span class="tip" role="tooltip">Apr · Revenue 180</span>
    </li>
    <!-- …по элементу на точку каждой серии -->
  </ol>
</figure>
```

```css
.chart { position: relative; }
.pts { position: absolute; inset: 0; margin: 0; padding: 0; list-style: none; pointer-events: none; }
.pts li {
  position: absolute; left: calc(var(--x) * 100%); top: calc(var(--y) * 100%);
  width: 24px; height: 24px; margin: -12px 0 0 -12px; border-radius: 50%;
  pointer-events: auto; anchor-name: --pt; anchor-scope: --pt;
}
.pts .tip {
  position: fixed; position-anchor: --pt; position-area: top; margin: 6px;
  position-try-fallbacks: flip-block, top span-left, bottom span-left, top span-right;
  visibility: hidden; white-space: nowrap; pointer-events: none;
}
.pts li:hover .tip, .pts li:focus-visible .tip { visibility: visible; }
```

Что показала проверка:

| Ситуация | Результат |
|---|---|
| Точка в середине графика | подсказка по центру над точкой (низ подсказки на 6 px выше точки) |
| Точка у верхнего края окна | подсказка сама перевернулась вниз (`flip-block`) |
| Точка у правого края окна, длинный текст | подсказка сдвинулась влево, её правый край совпал с краем окна (`top span-left`) |

Три вещи, на которых я споткнулся, пока это не заработало:
1. Слой `.pts` с `inset: 0` перекрывает SVG и глушит наведение на него. Нужны `pointer-events: none` на слое и `auto` на точках.
2. Нельзя центрировать точку через `translate: -50% -50%`. Любой `transform` делает элемент контейнером для `position: fixed` потомков, и подсказка перестаёт привязываться к якорю. Центрировать отрицательными `margin`.
3. `anchor-scope` обязателен: без него все точки делят одно имя `--pt`, и подсказки привязываются к последней.

И одно ограничение, которое определяет выбор варианта: **SVG-элемент не может быть якорем.** Я поставил `anchor-name` на `<circle>` и привязал к нему HTML-блок: в Chromium 159 блок остался на своём обычном месте. Поэтому anchor positioning работает только с HTML-слоем, а не с точками внутри SVG.

Поддержка: anchor positioning по MDN в Baseline с января 2026, по [caniuse](https://caniuse.com/css-anchor-positioning) Chrome 125+, Firefox 147+, Safari 26+. В старых браузерах нужен запасной вариант: `@supports not (position-area: top)` и подсказка с `position: absolute; bottom: 100%` внутри точки, сторона выбрана сервером.

Здесь `visibility: hidden` допустим: текст для скринридера дублируется в `aria-label` точки или в таблице. Если дубля нет, заменить на `opacity: 0`.

#### Что выбрать

| | Вариант А (в SVG) | Вариант Б (HTML-слой) |
|---|---|---|
| Работает в любом браузере | да | с запасным вариантом |
| Сам не вылезает за край | нет, сторону выбирает сервер | да |
| Размер текста не зависит от масштаба | нет | да |
| Богатое содержимое подсказки | только SVG-текст | любой HTML |
| SVG самодостаточен (можно сохранить картинкой с подсказками) | да | нет |
| Точки совпадают с графиком при любом соотношении сторон | да | да, если SVG растянут на весь `.chart` без полей (`preserveAspectRatio` по умолчанию и совпадающие пропорции) |

Моё предложение: вариант Б как основной, с запасным позиционированием для старых браузеров. Он решает самую неприятную проблему серверных подсказок (край и ширина текста) без единой строки JS. Вариант А оставить для случая, когда нужен один самодостаточный SVG.

Не проверено: поведение на iOS Safari (срабатывает ли `:hover` по касанию на `<g>` в SVG и получает ли фокус `<li tabindex>`), Firefox и Safari в целом. Проверка была только в Chromium.

### 6.5. Порядок работ

1. **Ядро геометрии на сервере.** Тики и nice по d3 (приёмы 1, 3, 4, 5), число тиков от ширины viewBox (2), monotone-сглаживание (6), разрывы и округление (7). Это около 150 строк без зависимостей и с тестами на краевые случаи: `min == max`, отрицательные значения, дробные шаги.
2. **Полосы по X и вариант Б для точек.** Закрывает обе просьбы про подсказки без JS.
3. **Доступность.** Автоописание, скрытая таблица, `aria-hidden` на декоре, подписи точек с порогом (15-18). Здесь GooseUI может быть лучше ECharts, у которого в SSR описания нет.
4. **Анимация появления на CSS** с `prefers-reduced-motion` (13, 14).
5. **Прореживание больших рядов** на сервере (8).
6. **Необязательный остров** на 20-40 строк для больших данных и стрелок (20-23). График должен оставаться рабочим без него.

---

## 7. Чего в отчёте нет и что не проверено

- **Статьи, которые не открылись.** Medium-посты Mike Bostock «Introducing d3-scale» и «Introducing d3-shape» и «D3 is not a Data Visualization Library» Elijah Meeks (403); страницы Plot на observablehq.com (429, взяты те же тексты из репозитория); диссертация Steinarsson про LTTB (403, заменена статьёй MinMaxLTTB); сайт visx (пустой ответ). Блог Airbnb про visx и видеодоклады не искались.
- **Не читался код:** `d3-time` (временные тики), `d3-format`, hit-testing ECharts для `trigger: 'item'`, логарифмические шкалы ApexCharts, `LicenseEnforcer.js` в ApexCharts.
- **Ничего из библиотек не запускалось.** Выводы о поведении на сервере у Recharts, visx и Nivo сделаны по коду.
- **Данные о поддержке браузерами** взяты с caniuse (статистика за октябрь 2026) и из баннеров Baseline на MDN. Почему caniuse помечает anchor positioning в Chrome и Firefox как partial, выяснить не удалось.
- **Проверка подсказок** сделана только в Chromium 159. Firefox, Safari и тач-устройства не проверялись.
- **Набросок острова в 6.3 и приёмы с `:has()` в 6.2** (приглушение серий, легенда на чекбоксах) не тестировались.
- **Размеры visx и Nivo** взяты с bundlephobia, а не измерены: у этих пакетов нет собранного бандла.
- **Исходников GooseUI Chart у меня не было.** Рекомендации опираются на описание из задачи: серверный SVG, без зависимостей, подсказки на `:hover` / `:focus`, цвета из `--chart-1..5`.
