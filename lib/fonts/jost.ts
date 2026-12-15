import localFont from "next/font/local"
import "./jost.css"

// Шрифт лежит в репозитории (lib/fonts/files), а не скачивается с Google Fonts
// на каждом `next build`. Файлы — тот же шрифт из github.com/google/fonts (OFL,
// текст в files/licenses), порезанный на те же сабсеты и unicode-range, что
// в CSS Google Fonts:
//   pyftsubset <font>.ttf --unicodes=<сабсет> --layout-features='*' --flavor=woff2
// Здесь — сабсет, который раньше стоял в subsets и предзагружается (cyrillic);
// остальные лежат в jost.css без preload, как раньше у Google Fonts.
// Каждый шрифт в своём модуле: next/font предзагружает все шрифты импортированного модуля.
//
// Имя константы не менять: next/font/local берёт font-family из имени переменной,
// на него ссылается jost.css и globals.css ("Outfit", "Jost", "Outfit Fallback").

// В Outfit нет кириллицы, Jost — близкий геометрический гротеск. Предзагружается
// только cyrillic-сабсет
const Jost = localFont({
  src: [
    { path: "./files/Jost-cyrillic.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-jost",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116",
    },
  ],
})

export { Jost as jost }
