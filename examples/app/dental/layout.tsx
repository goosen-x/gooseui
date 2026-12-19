import "@fontsource-variable/manrope"
import "./globals.css"
export const metadata = { title: "Denta — семейная стоматология" }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
