const rows = [
  ["INV001", "Paid", "$250.00"],
  ["INV002", "Pending", "$150.00"],
  ["INV003", "Unpaid", "$350.00"],
  ["INV004", "Paid", "$450.00"],
]

export default function CardPreview() {
  return (
    <div
      className="flex size-full items-center justify-center p-3"
      aria-hidden="true"
    >
      <table className="w-[210px] text-[10px]">
        <thead>
          <tr className="border-b">
            <th className="h-6 px-1.5 text-left font-medium">Invoice</th>
            <th className="h-6 px-1.5 text-left font-medium">Status</th>
            <th className="h-6 px-1.5 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([invoice, status, amount], index) => (
            <tr
              key={invoice}
              className={
                index === 1 ? "border-b bg-muted/50" : "border-b last:border-0"
              }
            >
              <td className="px-1.5 py-1 font-medium">{invoice}</td>
              <td className="px-1.5 py-1 text-muted-foreground">{status}</td>
              <td className="px-1.5 py-1 text-right">{amount}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t bg-muted/50 font-medium">
            <td className="px-1.5 py-1" colSpan={2}>
              Total
            </td>
            <td className="px-1.5 py-1 text-right">$1,200.00</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
