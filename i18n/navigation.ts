import { createNavigation } from "next-intl/navigation"
import { routing } from "./routing"

export { Link } from "./link"

// Хуки и функции навигации с учётом языка: /docs на русской версии ведёт на /ru/docs
export const { redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing)
