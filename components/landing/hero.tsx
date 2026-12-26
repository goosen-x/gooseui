"use client"

import { Send } from "lucide-react"
import { useLocale } from "next-intl"
import { useState } from "react"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { useCopyToast } from "@/hooks/use-copy-toast"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import { BorderBeam } from "@/registry/gooseui/effects/border-beam"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { CopyButton } from "@/registry/gooseui/ui/copy-button"
import { Input } from "@/registry/gooseui/ui/input"
import { Marquee } from "@/registry/gooseui/ui/marquee"
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"
import { ThemeCustomizerPill } from "@/registry/gooseui/ui/theme-customizer"

const cliCommand = "npx shadcn@latest add @gooseui/button"
const shadcnDirectoryUrl = "https://ui.shadcn.com/docs/directory?q=gooseui"

const en = {
  badge: "Listed in the shadcn/ui registry directory",
  title: "Build Modern Interfaces Faster",
  description:
    "Components and effects for React with Tailwind or CSS Modules, and standalone HTML + CSS. The code goes into your project, and one button hands it to your AI.",
  getStarted: "Get Started",
  components: "Components",
  counterIncremented: "Counter incremented",
  primaryDesc: "Default button style",
  secondaryDesc: "Secondary button style",
  outlineDesc: "Outline button style",
  ghostDesc: "Ghost button style",
  inputPlaceholder: "Type here...",
  message: "Message",
  send: "Send",
  messageSent: "Message sent!",
  clickToIncrement: "Click to increment",
  checkboxLabel: "Animated checkbox",
  checked: "Checked!",
  unchecked: "Unchecked",
  checkboxChanged: "Checkbox state changed",
  commandCopied: "Command copied",
  askAgent: "Or ask your agent:",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    badge: "В официальном каталоге реестров shadcn/ui",
    title: "Собирайте интерфейсы быстрее",
    description:
      "Компоненты и эффекты для React на Tailwind или CSS-модулях и самостоятельные HTML + CSS. Код остаётся в вашем проекте, а одной кнопкой его можно отдать ИИ.",
    getStarted: "Начать",
    components: "Компоненты",
    counterIncremented: "Счётчик увеличен",
    primaryDesc: "Стиль кнопки по умолчанию",
    secondaryDesc: "Стиль вторичной кнопки",
    outlineDesc: "Стиль кнопки с обводкой",
    ghostDesc: "Стиль прозрачной кнопки",
    inputPlaceholder: "Введите текст...",
    message: "Сообщение",
    send: "Отправить",
    messageSent: "Сообщение отправлено!",
    clickToIncrement: "Нажмите, чтобы увеличить",
    checkboxLabel: "Анимированный чекбокс",
    checked: "Отмечено!",
    unchecked: "Снято",
    checkboxChanged: "Состояние чекбокса изменилось",
    commandCopied: "Команда скопирована",
    askAgent: "Или попросите агента:",
  },
}

export function Hero() {
  const t = content[useLocale() as Locale]
  const copyToast = useCopyToast()
  const [counter, setCounter] = useState(1337)
  const [inputValue, setInputValue] = useState("")
  const [inputError, setInputError] = useState(false)

  const incrementCounter = () => {
    const increment = Math.floor(Math.random() * 10) + 1
    setCounter((prev) => prev + increment)
    customToast.info(`+${increment}`, {
      description: t.counterIncremented,
    })
  }

  return (
    <div className="relative min-h-[calc(100svh-3.5rem)] flex items-center">
      {/* Dot background */}
      <div
        className={cn(
          "absolute inset-0",
          "[background-size:20px_20px]",
          "[background-image:radial-gradient(#d4d4d4_1px,transparent_1px)]",
          "dark:[background-image:radial-gradient(#404040_1px,transparent_1px)]",
        )}
      />
      {/* Radial gradient fade */}
      <div className="pointer-events-none absolute inset-0 bg-background [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />

      <div className="relative z-10 py-8 sm:py-12 md:py-20 max-w-6xl mx-auto px-4 sm:px-6 w-full">
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-16 items-center lg:items-start w-full">
          {/* Left side - Text content */}
          <div className="w-full min-w-0 flex-1">
            <a
              href={shadcnDirectoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/badge inline-flex cursor-pointer items-center rounded-full border px-3 py-1 sm:px-4 sm:py-1.5 text-xs sm:text-sm font-medium mb-4 sm:mb-6 backdrop-blur-[1px] bg-background/20 transition-colors hover:border-primary/60 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 256 256"
                className="size-4 mr-2"
              >
                <rect width="256" height="256" fill="none" />
                <line
                  x1="208"
                  y1="128"
                  x2="128"
                  y2="208"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="32"
                />
                <line
                  x1="192"
                  y1="40"
                  x2="40"
                  y2="192"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="32"
                />
              </svg>
              <span>{t.badge}</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="ml-1.5 size-3.5 text-muted-foreground transition-transform group-hover/badge:translate-x-0.5 group-hover/badge:-translate-y-0.5"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </a>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-[0.95] font-bold tracking-tight text-balance">
              {t.title}
            </h1>

            <p className="mt-3 sm:mt-4 md:mt-6 text-base sm:text-lg md:text-xl text-muted-foreground text-balance max-w-xl">
              {t.description}
            </p>

            <div className="mt-6 sm:mt-8 md:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button
                squircle
                size="default"
                className="sm:h-11 sm:px-8"
                asChild
              >
                <Link href="/docs" prefetch="auto">
                  {t.getStarted}
                </Link>
              </Button>
              <Button
                squircle
                variant="outline"
                size="default"
                className="sm:h-11 sm:px-8 backdrop-blur-[2px] bg-background/20 hover:bg-background/20 hover:backdrop-blur-md transition-all"
                asChild
              >
                <Link href="/docs/components">{t.components}</Link>
              </Button>
            </div>

            {/* Prompt for an AI agent */}
            <AgentPrompt
              label={t.askAgent}
              truncate
              className="mt-4 max-w-xl text-xs sm:text-sm"
            />

            {/* Tech stack */}
            <Marquee
              duration={30}
              pauseOnHover
              gap={28}
              className="mt-10 max-w-xl text-xs font-medium uppercase tracking-widest text-muted-foreground"
            >
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M1.5 0h21l-1.91 21.563L11.977 24l-8.564-2.438L1.5 0zm7.031 9.75l-.232-2.718 10.059.003.23-2.622L5.412 4.41l.698 8.01h9.126l-.326 3.426-2.91.804-2.955-.81-.188-2.11H6.248l.33 4.171L12 19.351l5.379-1.443.744-8.157H8.531z" />
                </svg>
                <span>HTML</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M0 0v20.16A3.84 3.84 0 0 0 3.84 24h16.32A3.84 3.84 0 0 0 24 20.16V3.84A3.84 3.84 0 0 0 20.16 0Zm14.256 13.08c1.56 0 2.28 1.08 2.304 2.64h-1.608c.024-.288-.048-.6-.144-.84-.096-.192-.288-.264-.552-.264-.456 0-.696.264-.696.84-.024.576.288.888.768 1.08.72.288 1.608.744 1.92 1.296q.432.648.432 1.656c0 1.608-.912 2.592-2.496 2.592-1.656 0-2.4-1.032-2.424-2.688h1.68c0 .792.264 1.176.792 1.176.264 0 .456-.072.552-.24.192-.312.24-1.176-.048-1.512-.312-.408-.912-.6-1.32-.816q-.828-.396-1.224-.936c-.24-.36-.36-.888-.36-1.536 0-1.44.936-2.472 2.424-2.448m5.4 0c1.584 0 2.304 1.08 2.328 2.64h-1.608c0-.288-.048-.6-.168-.84-.096-.192-.264-.264-.528-.264-.48 0-.72.264-.72.84s.288.888.792 1.08c.696.288 1.608.744 1.92 1.296.264.432.408.984.408 1.656.024 1.608-.888 2.592-2.472 2.592-1.68 0-2.424-1.056-2.448-2.688h1.68c0 .744.264 1.176.792 1.176.264 0 .456-.072.552-.24.216-.312.264-1.176-.048-1.512-.288-.408-.888-.6-1.32-.816-.552-.264-.96-.576-1.2-.936s-.36-.888-.36-1.536c-.024-1.44.912-2.472 2.4-2.448m-11.031.018c.711-.006 1.419.198 1.839.63.432.432.672 1.128.648 1.992H9.336c.024-.456-.096-.792-.432-.96-.312-.144-.768-.048-.888.24-.12.264-.192.576-.168.864v3.504c0 .744.264 1.128.768 1.128a.65.65 0 0 0 .552-.264c.168-.24.192-.552.168-.84h1.776c.096 1.632-.984 2.712-2.568 2.688-1.536 0-2.496-.864-2.472-2.472v-4.032c0-.816.24-1.44.696-1.848.432-.408 1.146-.624 1.857-.63" />
                </svg>
                <span>CSS</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z" />
                </svg>
                <span>JavaScript</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" />
                </svg>
                <span>TypeScript</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12.001 13.5001C11.1725 13.5001 10.501 12.8285 10.501 12.0001C10.501 11.1716 11.1725 10.5001 12.001 10.5001C12.8294 10.5001 13.501 11.1716 13.501 12.0001C13.501 12.8285 12.8294 13.5001 12.001 13.5001ZM11.4733 16.4945C11.6479 16.705 11.8239 16.908 12.001 17.103C12.178 16.908 12.3541 16.705 12.5286 16.4945C12.3538 16.4982 12.1779 16.5001 12.001 16.5001C11.824 16.5001 11.6481 16.4982 11.4733 16.4945ZM9.47837 16.3694C8.6762 16.2846 7.91035 16.1603 7.19268 16.0016C7.11832 16.3512 7.06134 16.6904 7.02243 17.0166C6.83358 18.6 7.09805 19.5617 7.50098 19.7943C7.9039 20.0269 8.86893 19.7751 10.1458 18.8199C10.4088 18.6231 10.6741 18.4042 10.9397 18.1649C10.4434 17.6228 9.95287 17.0217 9.47837 16.3694ZM16.8093 16.0016C16.0916 16.1603 15.3257 16.2846 14.5236 16.3694C14.0491 17.0217 13.5585 17.6228 13.0622 18.1649C13.3279 18.4042 13.5931 18.6231 13.8562 18.8199C15.133 19.7751 16.0981 20.0269 16.501 19.7943C16.9039 19.5617 17.1684 18.6 16.9795 17.0166C16.9406 16.6904 16.8836 16.3512 16.8093 16.0016ZM18.2598 15.6136C18.8364 18.2526 18.5328 20.3533 17.251 21.0933C15.9691 21.8334 13.9981 21.046 12.001 19.2271C10.0038 21.046 8.03282 21.8334 6.75098 21.0933C5.46913 20.3533 5.16555 18.2526 5.74217 15.6136C3.16842 14.7935 1.50098 13.4802 1.50098 12.0001C1.50098 10.5199 3.16842 9.20668 5.74217 8.38654C5.16555 5.74754 5.46913 3.64687 6.75098 2.9068C8.03282 2.16673 10.0038 2.95415 12.001 4.77302C13.9981 2.95415 15.9691 2.16673 17.251 2.9068C18.5328 3.64687 18.8364 5.74754 18.2598 8.38654C20.8335 9.20668 22.501 10.5199 22.501 12.0001C22.501 13.4802 20.8335 14.7935 18.2598 15.6136ZM10.9397 5.83521C10.6741 5.59597 10.4088 5.37703 10.1458 5.18024C8.86893 4.22499 7.9039 3.97321 7.50098 4.20584C7.09805 4.43847 6.83358 5.4001 7.02243 6.9835C7.06134 7.30969 7.11832 7.6489 7.19268 7.99857C7.91035 7.83985 8.6762 7.71556 9.47837 7.63078C9.95287 6.97848 10.4434 6.37737 10.9397 5.83521ZM14.5236 7.63078C15.3257 7.71556 16.0916 7.83985 16.8093 7.99857C16.8836 7.6489 16.9406 7.30969 16.9795 6.9835C17.1684 5.4001 16.9039 4.43847 16.501 4.20584C16.0981 3.97321 15.133 4.22499 13.8562 5.18024C13.5931 5.37703 13.3279 5.59597 13.0622 5.83521C13.5585 6.37737 14.0491 6.97848 14.5236 7.63078ZM12.5286 7.50565C12.3541 7.29515 12.178 7.09211 12.001 6.89711C11.8239 7.09211 11.6479 7.29515 11.4733 7.50565C11.6481 7.50194 11.824 7.50007 12.001 7.50007C12.1779 7.50007 12.3538 7.50194 12.5286 7.50565ZM8.37252 14.7042C8.28191 14.5547 8.19233 14.4033 8.10386 14.2501C8.01539 14.0968 7.92906 13.9435 7.84488 13.7903C7.74985 14.0467 7.66205 14.3007 7.58169 14.5515C7.83908 14.6074 8.10295 14.6583 8.37252 14.7042ZM10.3049 14.9377C10.8579 14.9788 11.4251 15.0001 12.001 15.0001C12.5769 15.0001 13.144 14.9788 13.697 14.9377C14.0091 14.4793 14.3111 13.9988 14.5991 13.5001C14.887 13.0013 15.1522 12.4995 15.393 12.0001C15.1522 11.5006 14.887 10.9988 14.5991 10.5001C14.3111 10.0013 14.0091 9.52081 13.697 9.06246C13.144 9.02133 12.5769 9.00007 12.001 9.00007C11.4251 9.00007 10.8579 9.02133 10.3049 9.06246C9.99283 9.52081 9.69086 10.0013 9.4029 10.5001C9.11494 10.9988 8.8498 11.5006 8.60892 12.0001C8.8498 12.4995 9.11494 13.0013 9.4029 13.5001C9.69086 13.9988 9.99283 14.4793 10.3049 14.9377ZM16.1571 10.2098C16.2521 9.9534 16.3399 9.6994 16.4203 9.44859C16.1629 9.39278 15.899 9.34182 15.6294 9.29591C15.72 9.44543 15.8096 9.59683 15.8981 9.75007C15.9866 9.9033 16.0729 10.0566 16.1571 10.2098ZM6.13143 9.83671C5.79142 9.94714 5.46917 10.0674 5.16723 10.1968C3.70154 10.825 3.00098 11.5348 3.00098 12.0001C3.00098 12.4653 3.70154 13.1752 5.16723 13.8033C5.46917 13.9327 5.79142 14.053 6.13143 14.1634C6.35281 13.4625 6.6281 12.7371 6.95576 12.0001C6.6281 11.263 6.35281 10.5376 6.13143 9.83671ZM7.58169 9.44859C7.66205 9.6994 7.74985 9.9534 7.84488 10.2098C7.92906 10.0566 8.01539 9.9033 8.10386 9.75007C8.19233 9.59683 8.28191 9.44543 8.37252 9.29591C8.10295 9.34182 7.83908 9.39278 7.58169 9.44859ZM17.8705 14.1634C18.2105 14.053 18.5328 13.9327 18.8347 13.8033C20.3004 13.1752 21.001 12.4653 21.001 12.0001C21.001 11.5348 20.3004 10.825 18.8347 10.1968C18.5328 10.0674 18.2105 9.94714 17.8705 9.83671C17.6491 10.5376 17.3739 11.263 17.0462 12.0001C17.3739 12.7371 17.6491 13.4625 17.8705 14.1634ZM16.4203 14.5515C16.3399 14.3007 16.2521 14.0467 16.1571 13.7903C16.0729 13.9435 15.9866 14.0968 15.8981 14.2501C15.8096 14.4033 15.72 14.5547 15.6294 14.7042C15.899 14.6583 16.1629 14.6074 16.4203 14.5515Z" />
                </svg>
                <span>React</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 133 80"
                >
                  <path d="M66.5 0C48.7668 0 37.6832 8.86684 33.25 26.6C39.9 17.7332 47.6582 14.4082 56.525 16.625C61.5837 17.8895 65.1996 21.56 69.2021 25.6222C75.7222 32.2406 83.2679 39.9 99.75 39.9C117.483 39.9 128.567 31.0332 133 13.3C126.35 22.1668 118.592 25.4918 109.725 23.275C104.666 22.0105 101.05 18.34 97.0479 14.2778C90.5278 7.65945 82.9821 0 66.5 0ZM33.25 39.9C15.5168 39.9 4.43316 48.7668 0 66.5C6.65 57.6332 14.4082 54.3082 23.275 56.525C28.3337 57.7895 31.9496 61.46 35.9521 65.5222C42.4722 72.1405 50.0179 79.8 66.5 79.8C84.2332 79.8 95.3168 70.9332 99.75 53.2C93.1 62.0668 85.3418 65.3918 76.475 63.175C71.4163 61.9105 67.8004 58.24 63.7979 54.1778C57.2778 47.5594 49.7321 39.9 33.25 39.9Z" />
                </svg>
                <span>Tailwind CSS</span>
              </span>
              <span className="group flex shrink-0 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-foreground">
                <svg
                  aria-hidden="true"
                  className="h-4"
                  fill="currentColor"
                  viewBox="0 0 256 256"
                >
                  <path d="M0 0h256v256H0z" fill="none" />
                  <path
                    d="M208 128l-80 80M192 40L40 192"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="25"
                  />
                </svg>
                <span>shadcn/ui</span>
              </span>
            </Marquee>
          </div>

          {/* Right side - Grid preview */}
          <div className="flex-1 w-full max-w-xl lg:max-w-none">
            <div className="grid grid-cols-2 gap-3 grid-flow-dense">
              {/* Buttons Card - Spans 2 columns */}
              <div
                className="group relative col-span-2 overflow-hidden border border-border/50 border-dashed p-2 transition-all hover:border-border"
                style={
                  {
                    cornerShape: "squircle",
                    borderRadius: "1.5rem",
                  } as React.CSSProperties
                }
              >
                <div
                  className="border bg-background overflow-hidden"
                  style={
                    {
                      cornerShape: "squircle",
                      borderRadius: "1rem",
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center justify-between border-b bg-muted/50 px-4 py-3">
                    <code className="text-xs text-muted-foreground">
                      {cliCommand}
                    </code>
                    <CopyButton
                      size="sm"
                      value={cliCommand}
                      {...copyToast(t.commandCopied)}
                    />
                  </div>
                  <div className="p-3 sm:p-6 md:p-8 grid grid-cols-2 sm:flex items-center justify-center gap-2 sm:gap-4">
                    <Button
                      squircle
                      size="sm"
                      className="sm:h-9 sm:px-4 text-xs sm:text-sm"
                      onClick={() =>
                        customToast.success("Primary Button", {
                          description: t.primaryDesc,
                        })
                      }
                    >
                      Primary
                    </Button>
                    <Button
                      squircle
                      variant="secondary"
                      size="sm"
                      className="sm:h-9 sm:px-4 text-xs sm:text-sm"
                      onClick={() =>
                        customToast.info("Secondary Button", {
                          description: t.secondaryDesc,
                        })
                      }
                    >
                      Secondary
                    </Button>
                    <Button
                      squircle
                      variant="outline"
                      size="sm"
                      className="sm:h-9 sm:px-4 text-xs sm:text-sm backdrop-blur-[2px] bg-background/20 hover:bg-background/40"
                      onClick={() =>
                        customToast.warning("Outline Button", {
                          description: t.outlineDesc,
                        })
                      }
                    >
                      Outline
                    </Button>
                    <Button
                      squircle
                      variant="ghost"
                      size="sm"
                      className="sm:h-9 sm:px-4 text-xs sm:text-sm"
                      onClick={() =>
                        customToast.error("Ghost Button", {
                          description: t.ghostDesc,
                        })
                      }
                    >
                      Ghost
                    </Button>
                  </div>
                </div>
                <BorderBeam
                  duration={8}
                  colorFrom="#10b981"
                  colorTo="#3b82f6"
                  squircle
                />
              </div>

              {/* Input Card - hidden on mobile */}
              <div
                className="hidden sm:block group border border-border/50 border-dashed p-2 transition-all hover:border-border"
                style={
                  {
                    cornerShape: "squircle",
                    borderRadius: "1.5rem",
                  } as React.CSSProperties
                }
              >
                <div
                  className="h-full border bg-background overflow-hidden flex flex-col"
                  style={
                    {
                      cornerShape: "squircle",
                      borderRadius: "1rem",
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                    <code className="text-xs text-muted-foreground">
                      input.tsx
                    </code>
                  </div>
                  <div className="p-4 flex-1 flex items-center justify-center">
                    <div className="flex gap-2 w-full">
                      <Input
                        aria-label={t.message}
                        placeholder={t.inputPlaceholder}
                        className={cn(
                          "h-8 text-base",
                          inputError && "border-red-500 ring-2 ring-red-500/30",
                        )}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                      />
                      <Button
                        squircle
                        size="sm"
                        aria-label={t.send}
                        className="h-8 px-3"
                        onClick={() => {
                          if (inputValue.trim()) {
                            customToast.success(t.messageSent, {
                              description: inputValue,
                            })
                            setInputValue("")
                          } else {
                            setInputError(true)
                            setTimeout(() => setInputError(false), 500)
                          }
                        }}
                      >
                        <Send className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Theme Customizer Card */}
              <div
                className="group border border-border/50 border-dashed p-2 transition-all hover:border-border"
                style={
                  {
                    cornerShape: "squircle",
                    borderRadius: "1.5rem",
                  } as React.CSSProperties
                }
              >
                <div
                  className="h-full border bg-background flex flex-col"
                  style={
                    {
                      cornerShape: "squircle",
                      borderRadius: "1rem",
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                    <code className="text-xs text-muted-foreground">
                      theme.tsx
                    </code>
                  </div>
                  <div className="p-4 flex-1 flex items-center justify-center">
                    <ThemeCustomizerPill className="static left-auto translate-x-0 shadow-none" />
                  </div>
                </div>
              </div>

              {/* Sliding Number Card */}
              <div
                className="col-span-2 sm:col-span-1 group border border-border/50 border-dashed p-2 transition-all hover:border-border"
                style={
                  {
                    cornerShape: "squircle",
                    borderRadius: "1.5rem",
                  } as React.CSSProperties
                }
              >
                <div
                  className="h-full border bg-background overflow-hidden flex flex-col"
                  style={
                    {
                      cornerShape: "squircle",
                      borderRadius: "1rem",
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                    <code className="text-xs text-muted-foreground">
                      sliding-number.tsx
                    </code>
                  </div>
                  <button
                    onClick={incrementCounter}
                    className="p-4 flex-1 w-full flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-muted/30 transition-colors"
                  >
                    <span className="text-xs text-muted-foreground">
                      {t.clickToIncrement}
                    </span>
                    <SlidingNumber
                      value={counter}
                      className="text-2xl font-bold"
                    />
                  </button>
                </div>
              </div>

              {/* Checkbox Card */}
              <div
                className="group border border-border/50 border-dashed p-2 transition-all hover:border-border"
                style={
                  {
                    cornerShape: "squircle",
                    borderRadius: "1.5rem",
                  } as React.CSSProperties
                }
              >
                <div
                  className="h-full border bg-background overflow-hidden flex flex-col"
                  style={
                    {
                      cornerShape: "squircle",
                      borderRadius: "1rem",
                    } as React.CSSProperties
                  }
                >
                  <div className="flex items-center gap-2 border-b bg-muted/50 px-4 py-3">
                    <code className="text-xs text-muted-foreground">
                      checkbox.tsx
                    </code>
                  </div>
                  <div className="p-4 flex-1 flex items-center justify-center">
                    <Checkbox
                      label={t.checkboxLabel}
                      defaultChecked
                      onChange={(e) =>
                        e.target.checked
                          ? customToast.success(t.checked, {
                              description: t.checkboxChanged,
                            })
                          : customToast.error(t.unchecked, {
                              description: t.checkboxChanged,
                            })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
