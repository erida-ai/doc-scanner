import { useRef } from "react";
import { useExpenseSession } from "./hooks/useExpenseSession";
import { CameraPanel }        from "./components/CameraPanel";
import { ExpenseResult }      from "./components/expenses/ExpenseResult";
import { BatchExpenseResult } from "./components/expenses/BatchExpenseResult";
import { Footer }             from "./components/Footer";

interface Props {
  onBack: () => void;
}

export function ExpenseTab({ onBack }: Props) {
  const { state, analyze, analyzeBatch, exportCsv, exportBatchCsv, reset } = useExpenseSession();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isScanning       = state.phase === "scanning" || state.phase === "batch-scanning";
  const isBatchScanning  = state.phase === "batch-scanning";

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    e.target.value = "";
    analyzeBatch(files);
  }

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

        {state.phase === "result" && (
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

        {state.phase === "batch-result" && (
          <div className="flex gap-2">
            <button
              onClick={exportBatchCsv}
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
              Ново качване
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 grid grid-cols-2 gap-0 overflow-hidden">
        <div className="border-r border-brand-border p-6 flex flex-col gap-5">
          <CameraPanel
            onCapture={analyze}
            scanning={state.phase === "scanning"}
            label="Поставете касовата бележка под камерата"
            actionLabel="СКАНИРАЙ БЕЛЕЖКА"
          />

          <div className="border-t border-brand-border pt-5">
            <p className="text-xs text-gray-500 mb-3">Или качи няколко файла наведнъж</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleFiles}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isScanning}
              className="w-full py-3 rounded-xl border border-brand-border text-sm text-gray-300
                         hover:border-gray-500 hover:text-white hover:bg-white/[0.03]
                         disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isBatchScanning && state.phase === "batch-scanning"
                ? `Обработват се ${state.total} файла…`
                : "Избери файлове (до 20)"}
            </button>
          </div>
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

          {state.phase === "batch-scanning" && (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-400 text-sm">
              <div className="w-6 h-6 border-2 border-brand-green/40 border-t-brand-green rounded-full animate-spin" />
              Анализират се {state.total} файла…
            </div>
          )}

          {state.phase === "result" && (
            <div className="flex flex-col gap-6">
              {state.items.length > 1 && (
                <p className="text-sm text-gray-400">
                  Открити {state.items.length} бележки в изображението
                </p>
              )}
              {state.items.map((item, i) => (
                <ExpenseResult
                  key={item.session_id}
                  expense={item.expense}
                  index={state.items.length > 1 ? i + 1 : undefined}
                />
              ))}
            </div>
          )}

          {state.phase === "batch-result" && (
            <BatchExpenseResult results={state.results} />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
