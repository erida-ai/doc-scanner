import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth }          from "./firebase";
import { useSession }    from "./hooks/useSession";
import { useHistory }    from "./hooks/useHistory";
import { CameraPanel }   from "./components/CameraPanel";
import { ResultsPanel }  from "./components/ResultsPanel";
import { ChatPanel }     from "./components/ChatPanel";
import { HistoryPanel }  from "./components/HistoryPanel";
import { Footer }        from "./components/Footer";

type View = "scan" | "history";

export default function App() {
  const [view, setView] = useState<View>("scan");
  const [restoring, setRestoring] = useState(false);

  const {
    state, chatLog, chatLoading,
    analyze, ask, exportPdf, reset, restoreSession,
  } = useSession();

  const { documents, total, loading: histLoading, fetchHistory, restoreDocument, clearHistory } = useHistory();

  const isScanning = state.phase === "scanning";
  const hasResult  = state.phase === "result";

  const handleViewChange = (v: View) => {
    setView(v);
    if (v === "history") fetchHistory(true);
  };

  const handleHistoryRestore = async (docId: string) => {
    setRestoring(true);
    const data = await restoreDocument(docId);
    setRestoring(false);
    if (data) {
      restoreSession(data.sessionId, data.analysis, data.quickQuestions);
      setView("scan");
    }
  };

  const handleClearHistory = async () => {
    await clearHistory();
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      <header className="border-b border-brand-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <img src="/logo.webp" alt="Erida" className="h-12 w-auto" />
          <span className="text-gray-500 text-xs tracking-widest uppercase hidden sm:block">
            Дигитален Архив
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* View tabs */}
          <button
            onClick={() => handleViewChange("scan")}
            className={`px-3 py-2 rounded-lg text-sm border transition-colors ${
              view === "scan"
                ? "border-brand-green/60 text-brand-green bg-brand-green/10"
                : "border-brand-border text-gray-400 hover:text-white hover:border-gray-500"
            }`}
          >
            Сканирай
          </button>
          <button
            onClick={() => handleViewChange("history")}
            className={`px-3 py-2 rounded-lg text-sm border transition-colors ${
              view === "history"
                ? "border-brand-green/60 text-brand-green bg-brand-green/10"
                : "border-brand-border text-gray-400 hover:text-white hover:border-gray-500"
            }`}
          >
            История
          </button>

          <div className="w-px h-5 bg-brand-border mx-1" />

          {view === "scan" && hasResult && (
            <>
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
            </>
          )}

          <button
            onClick={() => signOut(auth)}
            className="px-3 py-2 rounded-lg text-xs border border-brand-border text-gray-500
                       hover:border-gray-500 hover:text-white transition-colors"
            title="Изход"
          >
            Изход
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden flex flex-col">
        {view === "scan" ? (
          <div className="flex-1 grid grid-cols-2 gap-0 overflow-hidden">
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

              {restoring && (
                <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
                  Зареждане на документ...
                </div>
              )}

              {hasResult && !restoring && (
                <>
                  <ResultsPanel analysis={state.analysis} />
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
          </div>
        ) : (
          <HistoryPanel
            documents={documents}
            total={total}
            loading={histLoading || restoring}
            onLoadMore={() => fetchHistory(false)}
            onRestore={handleHistoryRestore}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
