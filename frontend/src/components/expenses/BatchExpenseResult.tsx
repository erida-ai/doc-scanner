import type { BatchExpenseItem } from "../../types";

interface Props {
  results: BatchExpenseItem[];
}

export function BatchExpenseResult({ results }: Props) {
  const successful = results.filter(r => r.expense !== null);
  const totalAmount = successful.reduce((sum, r) => sum + (r.expense?.total_amount ?? 0), 0);
  const currency = successful[0]?.expense?.currency ?? "";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-200">Batch резултати</h2>
        <span className="text-sm text-gray-500">
          {successful.length} / {results.length} успешни
        </span>
      </div>

      <div className="rounded-xl border border-brand-border bg-brand-panel p-4 flex items-baseline justify-between">
        <span className="text-gray-400 text-sm">Обща сума</span>
        <span className="text-2xl font-bold text-white">
          {totalAmount > 0 ? `${totalAmount.toFixed(2)} ${currency}` : "—"}
        </span>
      </div>

      <div className="rounded-xl border border-brand-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-brand-border bg-brand-panel">
              <th className="text-left px-3 py-2.5 text-gray-400 font-medium">Файл</th>
              <th className="text-left px-3 py-2.5 text-gray-400 font-medium">Търговец</th>
              <th className="text-left px-3 py-2.5 text-gray-400 font-medium">Дата</th>
              <th className="text-right px-3 py-2.5 text-gray-400 font-medium">Сума</th>
              <th className="text-left px-3 py-2.5 text-gray-400 font-medium">Статус</th>
            </tr>
          </thead>
          <tbody>
            {results.map((item, i) => (
              <tr key={i} className="border-b border-brand-border/40 last:border-0 hover:bg-white/[0.02]">
                <td
                  className="px-3 py-2.5 text-gray-400 max-w-[130px] truncate"
                  title={item.filename}
                >
                  {item.filename}
                </td>
                {item.error ? (
                  <td colSpan={4} className="px-3 py-2.5 text-red-400 text-xs">
                    {item.error}
                  </td>
                ) : (
                  <>
                    <td className="px-3 py-2.5 text-white">
                      {item.expense?.merchant_name ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 text-gray-300">
                      {item.expense?.date ?? "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right text-white font-medium">
                      {item.expense?.total_amount != null
                        ? `${item.expense.total_amount.toFixed(2)} ${item.expense.currency ?? ""}`
                        : "—"}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-xs font-medium ${
                          item.expense?.auto_approved ? "text-green-400" : "text-orange-400"
                        }`}
                      >
                        {item.expense?.auto_approved ? "Одобрен" : "Чака"}
                      </span>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
