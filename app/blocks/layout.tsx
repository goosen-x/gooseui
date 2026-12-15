import { ThemeProvider } from "@/components/theme-provider"
import { geistMono } from "@/lib/fonts/geist-mono"
import { outfit } from "@/lib/fonts/outfit"

// Превью блоков открываются в iframe без языкового префикса, поэтому свой <html>
export default function BlocksLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${outfit.variable} ${geistMono.variable} min-h-screen bg-background font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
