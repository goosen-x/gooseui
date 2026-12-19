import "@fontsource-variable/cormorant-garamond"
import "@fontsource-variable/cormorant-garamond/wght-italic.css"
import "@fontsource-variable/manrope"
import "./globals.css"
export const metadata = { title: "Sera — итальянское бистро" }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}
