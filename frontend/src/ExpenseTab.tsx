import { useExpenseSession } from "./hooks/useExpenseSession";
import { CameraPanel }       from "./components/CameraPanel";
import { ExpenseResult }     from "./components/expenses/ExpenseResult";

interface Props {
  onBack: () => void;
}

export function ExpenseTab({ onBack }: Props) {
  const { state, analyze, exportCsv, reset } = useExpenseSession();

  const isScanning = state.phase === "scanning";
  const hasResult  = state.phase === "result";

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      <header className="border-b border-brand-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => { reset(); onBack(); }}
            className="text-gray-500 hover:text-white transition-colors text-sm"
          >
            ← Назад
          </button>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Разходи и командировки
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Автоматична обработка на касови бележки
            </p>
          </div>
        </div>

        {hasResult && (
          <div className="flex gap-2">
            <button
              onClick={exportCsv}
              className="px-4 py-2 rounded-lg text-sm font-medium
                         bg-brand-green/20 border border-brand-green/40 text-brand-green
                         hover:bg-brand-green/30 transition-colors"
            >
              Експорт CSV
            </button>
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg text-sm border border-brand-border text-gray-400
                         hover:border-gray-500 hover:text-white transition-colors"
            >
              Нова бележка
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 grid grid-cols-2 gap-0 overflow-hidden">
        <div className="border-r border-brand-border p-6 flex flex-col">
          <CameraPanel
            onCapture={analyze}
            scanning={isScanning}
            label="Поставете касовата бележка под камерата"
            actionLabel="СКАНИРАЙ БЕЛЕЖКА"
          />
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {state.phase === "idle" && (
            <div className="flex-1 flex items-center justify-center text-gray-600 text-sm">
              Сканирайте касова бележка или малка фактура.
            </div>
          )}

          {state.phase === "error" && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300 text-sm">
              ⚠ {state.message}
            </div>
          )}

          {hasResult && <ExpenseResult expense={state.expense} />}
        </div>
      </main>
    </div>
  );
}
