import { useSession } from "./hooks/useSession";
import { CameraPanel }  from "./components/CameraPanel";
import { ResultsPanel } from "./components/ResultsPanel";
import { ChatPanel }    from "./components/ChatPanel";

export default function App() {
  const { state, chatLog, chatLoading, analyze, ask, exportPdf, reset } = useSession();

  const isScanning = state.phase === "scanning";
  const hasResult  = state.phase === "result";

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      <header className="border-b border-brand-border px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Дигиталният Архивар
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            Powered by Google Cloud &amp; Gemini
          </p>
        </div>
        {hasResult && (
          <div className="flex gap-2">
            <button
              onClick={exportPdf}
              className="px-4 py-2 rounded-lg text-sm font-medium
                         bg-brand-green/20 border border-brand-green/40 text-brand-green
                         hover:bg-brand-green/30 transition-colors"
            >
              Класифицирай PDF
            </button>
            <button
              onClick={reset}
              className="px-4 py-2 rounded-lg text-sm border border-brand-border text-gray-400
                         hover:border-gray-500 hover:text-white transition-colors"
            >
              Нов документ
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 grid grid-cols-2 gap-0 overflow-hidden">
        <div className="border-r border-brand-border p-6 flex flex-col">
          <CameraPanel onCapture={analyze} scanning={isScanning} />
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {state.phase === "idle" && (
            <div className="flex-1 flex items-center justify-center text-gray-600 text-sm">
              Резултатите ще се появят след сканиране.
            </div>
          )}

          {state.phase === "error" && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300 text-sm">
              ⚠ {state.message}
            </div>
          )}

          {hasResult && (
            <>
              <ResultsPanel analysis={state.analysis} demoMode={state.demoMode} />

              <div className="border-t border-brand-border pt-6">
                <ChatPanel
                  quickQuestions={state.quickQuestions}
                  chatLog={chatLog}
                  loading={chatLoading}
                  onAsk={ask}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
