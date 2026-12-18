import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react"

const rows = [
  ["INV-2041", "North", "$7,925", true],
  ["INV-2040", "Lumen", "$4,210", false],
  ["INV-2039", "Kestrel", "$1,380", true],
  ["INV-2038", "Atlas", "$640", false],
] as const

export default function CardPreview() {
  return (
    <div className="w-full max-w-48 overflow-hidden rounded-lg border bg-card text-[.5625rem] leading-3 shadow-xs">
      <table className="w-full border-collapse whitespace-nowrap [&_tr>*]:px-0.5 [&_tr>*]:py-0.5 [&_tr>*:first-child]:pl-1.5 [&_tr>*:last-child]:pr-1.5">
        <thead className="bg-muted/70 text-left text-muted-foreground">
          <tr className="border-b">
            <th>
              <span className="block size-2 rounded-sm border" />
            </th>
            <th className="font-medium">Invoice</th>
            <th className="font-medium">Client</th>
            <th
              aria-sort="descending"
              className="text-right font-medium text-foreground"
            >
              <span className="inline-flex items-center gap-0.5">
                Total
                <ArrowDown className="size-2" />
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([number, client, amount, checked]) => (
            <tr
              key={number}
              data-selected={checked || undefined}
              className="group/row border-b data-selected:bg-primary/10"
            >
              <td>
                <span className="block size-2 rounded-sm border group-data-selected/row:border-primary group-data-selected/row:bg-primary" />
              </td>
              <td className="font-medium">{number}</td>
              <td className="text-muted-foreground">{client}</td>
              <td className="text-right tabular-nums">{amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-end gap-1 px-1.5 py-0.5 text-muted-foreground">
        <span className="tabular-nums">1–4 of 37</span>
        <ChevronLeft className="size-2.5 opacity-50" />
        <ChevronRight className="size-2.5" />
      </div>
    </div>
  )
}
