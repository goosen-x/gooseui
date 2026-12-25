import {
  ValueDiff,
  type ValueDiffItem,
  type ValueDiffLabels,
} from "@/registry/gooseui/ui/value-diff"

const texts = {
  en: {
    before: "Version 3",
    after: "Version 7",
    items: [
      {
        id: "price",
        label: "Price",
        kind: "changed",
        before: "$1,250",
        after: "$1,400",
      },
      {
        id: "condition",
        label: "Condition",
        kind: "added",
        after: "Very good, light scratches on the back",
      },
      { id: "discount", label: "Discount", kind: "removed", before: "10%" },
    ],
  },
  ru: {
    before: "Версия 3",
    after: "Версия 7",
    items: [
      {
        id: "price",
        label: "Цена",
        kind: "changed",
        before: "125 000 ₽",
        after: "140 000 ₽",
      },
      {
        id: "condition",
        label: "Состояние",
        kind: "added",
        after: "Очень хорошее, лёгкие царапины на обороте",
      },
      { id: "discount", label: "Скидка", kind: "removed", before: "10%" },
    ],
  },
} satisfies Record<
  string,
  { before: string; after: string; items: ValueDiffItem[] }
>

const ruLabels: ValueDiffLabels = {
  field: "Поле",
  before: "Было",
  after: "Стало",
  added: "добавлено",
  removed: "убрано",
  changed: "изменено",
  nothing: "Пусто",
}

export function ValueDiffDemo({
  ru,
  className,
}: {
  ru: boolean
  className?: string
}) {
  const t = ru ? texts.ru : texts.en
  return (
    <div className={className}>
      <ValueDiff
        items={t.items}
        beforeTitle={t.before}
        afterTitle={t.after}
        labels={ru ? ruLabels : undefined}
      />
    </div>
  )
}

export function ValueDiffWordsDemo({ ru }: { ru: boolean }) {
  const [same, was, now] = ru
    ? ["Отправим ", "в понедельник", "в среду"]
    : ["We ship it ", "on Monday", "on Wednesday"]
  return (
    <ValueDiff
      labels={ru ? ruLabels : undefined}
      items={[
        {
          id: "delivery",
          label: ru ? "Доставка" : "Delivery",
          kind: "changed",
          before: (
            <>
              {same}
              <del className="bg-destructive/20 no-underline">{was}</del>
            </>
          ),
          after: (
            <>
              {same}
              <ins className="bg-success/20 no-underline">{now}</ins>
            </>
          ),
        },
      ]}
    />
  )
}
