import "@fontsource-variable/manrope"
import "./globals.css"
export const metadata = { title: "TAKT — кофе свежей обжарки" }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
