import { useState } from "react";
import type { ExpenseAnalysis } from "../../types";

interface Props {
  expense: ExpenseAnalysis;
  index?:  number;
}

export function ExpenseResult({ expense, index }: Props) {
  const [approvalSent, setApprovalSent] = useState(false);

  const { auto_approved: approved, currency } = expense;
  const cur = currency ?? "?";

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-200">
        {index != null ? `Бележка ${index}` : "Резултат"}
      </h2>

      {/* Обща сума */}
      <div className="rounded-xl border border-brand-border bg-brand-panel p-5">
        <div className="flex items-baseline justify-between">
          <span className="text-gray-400 text-sm">Обща сума</span>
          <span className="text-4xl font-bold text-white">
            {expense.total_amount != null
              ? `${expense.total_amount.toFixed(2)} ${cur}`
              : "—"}
          </span>
        </div>
        {expense.vat_amount != null && (
          <p className="text-gray-500 text-xs mt-1 text-right">
            от които ДДС: {expense.vat_amount.toFixed(2)} {cur}
          </p>
        )}
      </div>

      {/* Статус на маршрутизиране */}
      <div
        className={`rounded-xl p-4 border ${
          approved
            ? "bg-green-500/10 border-green-500/30"
            : approvalSent
            ? "bg-blue-500/10 border-blue-500/30"
            : "bg-orange-500/10 border-orange-500/30"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                approved
                  ? "bg-green-400"
                  : approvalSent
                  ? "bg-blue-400"
                  : "bg-orange-400"
              }`}
            />
            <span
              className={`font-semibold ${
                approved
                  ? "text-green-400"
                  : approvalSent
                  ? "text-blue-400"
                  : "text-orange-400"
              }`}
            >
              {approved
                ? "Автоматично одобрен"
                : approvalSent
                ? "Изпратено за одобрение"
                : "Изисква одобрение от мениджър"}
            </span>
          </div>

          {!approved && !approvalSent && (
            <button
              onClick={() => setApprovalSent(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium shrink-0
                         bg-orange-500/20 border border-orange-500/40 text-orange-300
                         hover:bg-orange-500/30 transition-colors"
            >
              Изпрати за одобрение
            </button>
          )}
        </div>

        {!approved && !approvalSent && (
          <p className="text-xs text-gray-500 mt-2 ml-[22px]">
            Сумата надвишава прага от 100 {cur}
          </p>
        )}
        {approvalSent && (
          <p className="text-xs text-gray-500 mt-2 ml-[22px]">
            Нотификацията е изпратена до мениджъра за одобрение.
          </p>
        )}
      </div>

      {/* Детайли */}
      <div className="rounded-xl border border-brand-border bg-brand-panel p-5 space-y-3">
        <DetailRow label="Търговец" value={expense.merchant_name} />
        <DetailRow label="Дата" value={expense.date} />
        <DetailRow label="Категория" value={expense.category} />
        {expense.notes && <DetailRow label="Бележки" value={expense.notes} />}
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 items-start">
      <span className="text-gray-500 text-sm shrink-0">{label}</span>
      <span className="text-white text-sm text-right">{value}</span>
    </div>
  );
}
