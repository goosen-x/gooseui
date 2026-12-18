import { BurgerButton } from "@/registry/gooseui/ui/burger-button"

// A Server Component: the burger opens a popover menu on its own
export default function Header() {
  return (
    <header>
      <BurgerButton popoverTarget="main-menu" />
      <nav id="main-menu" popover="auto">…</nav>
    </header>
  )
}
