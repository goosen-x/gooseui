import localFont from "next/font/local"
import "./geist-mono.css"

// Шрифт лежит в репозитории (lib/fonts/files), а не скачивается с Google Fonts
// на каждом `next build`. Файлы — тот же шрифт из github.com/google/fonts (OFL,
// текст в files/licenses), порезанный на те же сабсеты и unicode-range, что
// в CSS Google Fonts:
//   pyftsubset <font>.ttf --unicodes=<сабсет> --layout-features='*' --flavor=woff2
// Здесь — сабсет, который раньше стоял в subsets и предзагружается (latin);
// остальные лежат в geist-mono.css без preload, как раньше у Google Fonts.
// Каждый шрифт в своём модуле: next/font предзагружает все шрифты импортированного модуля.
//
// Имя константы не менять: next/font/local берёт font-family из имени переменной,
// на него ссылается geist-mono.css.
export const geistMono = localFont({
  src: [
    {
      path: "./files/GeistMono-latin.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-geist-mono",
  display: "swap",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
})
