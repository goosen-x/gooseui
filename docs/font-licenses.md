# Реестр локальных шрифтов GooseUI

Проверено 2 января 2027 г. Всего 115 файлов, включая варианты и подмножества. Аудит охватывает исходники сайта и локальные образцы. Хеши 31 файла для сборки записаны в [release-fonts.sha256](release-fonts.sha256). Проверка перед деплоем выявляет новые, заменённые или отсутствующие файлы в `public` и `lib/fonts`.

## Сборка сайта

Исходники и условия сверены с Google Fonts. Для подмножеств из `lib/fonts/files` происхождение и команда нарезки записаны в модулях `lib/fonts`. Лицензии поставляются с проектом в [public/fonts/OFL.txt](../public/fonts/OFL.txt) и [lib/fonts/files/licenses](../lib/fonts/files/licenses).

| Семейство | Файлы | Лицензия и источник |
| --- | ---: | --- |
| Geist | 5 в `lib/fonts/files` | [OFL 1.1](https://github.com/google/fonts/blob/main/ofl/geist/OFL.txt) |
| Geist Mono | 6 в `lib/fonts/files`, 6 в `public/fonts` | [OFL 1.1](https://github.com/google/fonts/blob/main/ofl/geistmono/OFL.txt) |
| Jost | 3 в `lib/fonts/files`, 3 в `public/fonts` | [OFL 1.1](https://github.com/google/fonts/blob/main/ofl/jost/OFL.txt) |
| Outfit | 2 в `lib/fonts/files`, 2 в `public/fonts` | [OFL 1.1](https://github.com/google/fonts/blob/main/ofl/outfit/OFL.txt) |
| Golos Text | 4 в `public/fonts`, поставляются на превью | [OFL 1.1](https://github.com/google/fonts/blob/main/ofl/golostext/OFL.txt) |

## Образцы шрифтовых пар

Все 32 файла в `public/fonts/pairs` и 34 файла Fontsource в `.visualizations/font-pairs/fonts` совпадают побайтово с файлами указанных npm-архивов. Лицензии хранятся рядом с образцами. Эти шрифты остаются в локальных образцах.

| Семейство | Файлов | Лицензия и исходный архив |
| --- | ---: | --- |
| Manrope | 4 | [OFL 1.1 · 6.0.0](https://registry.npmjs.org/@fontsource-variable/manrope/-/manrope-6.0.0.tgz) |
| Lora | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/lora/-/lora-6.0.2.tgz) |
| PT Serif | 8 | [OFL 1.1 · 6.0.0](https://registry.npmjs.org/@fontsource/pt-serif/-/pt-serif-6.0.0.tgz) |
| PT Sans | 8 | [OFL 1.1 · 6.0.0](https://registry.npmjs.org/@fontsource/pt-sans/-/pt-sans-6.0.0.tgz) |
| Oswald | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/oswald/-/oswald-6.0.2.tgz) |
| Cormorant Garamond | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/cormorant-garamond/-/cormorant-garamond-6.0.2.tgz) |
| IBM Plex Sans | 12 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource/ibm-plex-sans/-/ibm-plex-sans-6.0.2.tgz) |
| Russo One | 3 | [OFL 1.1 · 6.0.0](https://registry.npmjs.org/@fontsource/russo-one/-/russo-one-6.0.0.tgz) |
| Exo 2 | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/exo-2/-/exo-2-6.0.2.tgz) |
| Comfortaa | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/comfortaa/-/comfortaa-6.0.2.tgz) |
| Montserrat | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/montserrat/-/montserrat-6.0.2.tgz) |
| Amatic SC | 3 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource/amatic-sc/-/amatic-sc-6.0.2.tgz) |
| Onest | 4 | [OFL 1.1 · 6.0.2](https://registry.npmjs.org/@fontsource-variable/onest/-/onest-6.0.2.tgz) |

Следующие файлы также остаются вне сборки.

| Семейство | Файлов | Источник и результат |
| --- | ---: | --- |
| Clear Sans | 1 | [Intel, Apache 2.0](https://github.com/intel/clear-sans). Исходный файл WOFF не идентифицирован |
| Montserrat Alternates | 1 | SkillQuiz, лицензия семейства [OFL 1.1](https://github.com/JulietaUla/Montserrat). Версия WOFF2 не идентифицирована |
| Nautilus Pompilius | 1 | [Архив с OFL 1.1](https://www.1001fonts.com/nautilus-pompilius-font.html). Зарезервировано имя, преобразования файла не установлены |
| Cormorant в образце Iris | 2 | [Семейство OFL 1.1](https://github.com/CatharsisFonts/Cormorant). Происхождение двух WOFF2 и встроенных копий не подтверждено |
| Akrobat | 2 | [Fontfabric](https://www.fontfabric.com/fonts/akrobat/). Право распространять локальные WOFF2 не подтверждено |
| Arkhip | 1 | [Архив образца](https://www.dafont.com/arkhip.font). Право распространять локальный OTF не подтверждено |
| Blogger Sans | 2 | [Архив образца](https://www.1001fonts.com/blogger-sans-font.html). Право распространять локальные WOFF не подтверждено |
| Gilroy | 1 | [Семейство Radomir Tinkov](https://www.myfonts.com/collections/gilroy-font-radomir-tinkov). TTF установлен на Mac, разрешение на распространение не найдено |
| Muller Narrow | 3 | [Fontfabric](https://www.fontfabric.com/fonts/muller/). Право распространять локальные WOFF2 не подтверждено |
| Perfograma | 1 | [Архив образца](https://www.1001fonts.com/perfograma-font.html). Локальный EULA, право распространять локальный OTF не подтверждено |
| Phenomena | 2 | [Fontfabric](https://www.fontfabric.com/fonts/phenomena/). Право распространять локальные WOFF2 не подтверждено |
| Rafale | 1 | [Архив образца](https://www.dafontfree.net/rafale-ru-font/f21774.htm). Право распространять локальный OTF не подтверждено |
