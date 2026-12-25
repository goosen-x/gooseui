import Image from "next/image"
import {
  InfiniteGrid,
  type InfiniteGridItem,
} from "@/registry/gooseui/ui/infinite-grid"

const objects = [
  ["car", "Car", "Машина"],
  ["wallet", "Wallet", "Кошелёк"],
  ["knot", "Metal knot", "Металлический узел"],
  ["heart", "Heart", "Сердце"],
  ["compass", "Compass and ruler", "Циркуль и линейка"],
  ["radio", "Radio", "Радио"],
  ["chest", "Treasure chest", "Сундук"],
  ["shield", "Shield", "Щит"],
  ["shell", "Shell", "Ракушка"],
  ["helmet", "Hard hat", "Каска"],
  ["eye", "Eye", "Глаз"],
  ["calendar", "Calendar", "Календарь"],
  ["gamepad", "Gamepad", "Геймпад"],
  ["tools", "Tools", "Инструменты"],
  ["lottery", "Lottery drum", "Лототрон"],
  ["document", "Document", "Документ"],
  ["spring", "Glass spring", "Стеклянная пружина"],
  ["megaphone", "Megaphone", "Мегафон"],
  ["laptop", "Laptop", "Ноутбук"],
  ["dice", "Dice", "Кубик"],
  ["code", "Code cube", "Куб с кодом"],
  ["refresh", "Refresh coin", "Монета со стрелками"],
  ["confetti", "Confetti", "Хлопушка"],
  ["typography", "Typography", "Типографика"],
]

export function InfiniteGridDemo({
  ru,
  wheel,
  className,
}: {
  ru: boolean
  wheel?: boolean
  className?: string
}) {
  const items: InfiniteGridItem[] = objects.map(([id, en, name]) => ({
    id,
    label: ru ? name : en,
    content: (
      <Image
        src={`/demo/infinite-grid/${id}.webp`}
        alt=""
        width={336}
        height={336}
        unoptimized
      />
    ),
  }))
  return (
    <InfiniteGrid
      items={items}
      wheel={wheel}
      className={className}
      label={ru ? "Бесконечная сетка" : "Infinite grid"}
      instructions={
        ru
          ? "Тяните сетку или двигайте её стрелками."
          : "Drag or use the arrow keys to move the grid."
      }
    />
  )
}
