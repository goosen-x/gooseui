const rows = [
  ["INV001", "Paid", "$250.00"],
  ["INV002", "Pending", "$150.00"],
  ["INV003", "Unpaid", "$350.00"],
  ["INV004", "Paid", "$450.00"],
]

export default function CardPreview() {
  return (
    <table className="w-full max-w-48 border-collapse text-[.625rem] leading-3 whitespace-nowrap [&_tr>*]:px-1 [&_tr>*]:py-0.5">
      <thead>
        <tr className="border-b">
          <th className="text-left font-medium">Invoice</th>
          <th className="text-left font-medium">Status</th>
          <th className="text-right font-medium">Amount</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([invoice, status, amount], index) => (
          <tr
            key={invoice}
            className={index === 1 ? "border-b bg-muted/50" : "border-b"}
          >
            <td className="font-medium">{invoice}</td>
            <td className="text-muted-foreground">{status}</td>
            <td className="text-right tabular-nums">{amount}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="bg-muted/50 font-medium">
          <th scope="row" className="text-left font-medium" colSpan={2}>
            Total
          </th>
          <td className="text-right tabular-nums">$1,200.00</td>
        </tr>
      </tfoot>
    </table>
  )
}
