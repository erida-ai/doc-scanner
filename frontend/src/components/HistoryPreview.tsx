import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "../api";
import type { ArchivedDocument, ChatMessage } from "../types";

const TYPE_LABELS: Record<string, string> = {
  contract:     "Договор",
  invoice:      "Фактура",
  fuel_receipt: "Бележка за гориво",
  generic:      "Касова бележка",
};

const TYPE_COLORS: Record<string, string> = {
  contract:     "bg-blue-500/15 text-blue-300 border-blue-500/30",
  invoice:      "bg-violet-500/15 text-violet-300 border-violet-500/30",
  fuel_receipt: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  generic:      "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("bg-BG", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

interface Props {
  doc:     ArchivedDocument;
  onClose: () => void;
}

export function HistoryPreview({ doc, onClose }: Props) {
  const { analysis } = doc;
  const typeKey   = analysis.document_type || "generic";
  const typeLabel = TYPE_LABELS[typeKey] ?? typeKey;
  const typeColor = TYPE_COLORS[typeKey] ?? TYPE_COLORS.generic;

  const [chatOpen,       setChatOpen]       = useState(false);
  const [restoring,      setRestoring]      = useState(false);
  const [quickQuestions, setQuickQuestions] = useState<string[]>([]);
  const [chatLog,        setChatLog]        = useState<ChatMessage[]>([]);
  const [chatLoading,    setChatLoading]    = useState(false);
  const [input,          setInput]          = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleOpenChat = async () => {
    setRestoring(true);
    try {
      const res = await apiFetch(`/api/history/${doc.id}/restore`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setQuickQuestions(data.quick_questions ?? []);
        setChatOpen(true);
      }
    } finally {
      setRestoring(false);
    }
  };

  const handleAsk = async (question: string) => {
    if (!question.trim() || chatLoading) return;
    setInput("");
    setChatLoading(true);
    try {
      const res = await apiFetch("/api/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ session_id: doc.id, question }),
      });
      const data = await res.json();
      setChatLog(prev => [...prev, { question, answer: data.answer }]);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } finally {
      setChatLoading(false);
    }
  };

  const handleExportPdf = async () => {
    const res = await apiFetch(`/api/export/${doc.id}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `arhiv-${doc.id.slice(0, 8)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={`relative flex flex-col bg-brand-panel border border-brand-border rounded-2xl
                       overflow-hidden shadow-2xl w-full transition-all duration-300
                       ${chatOpen ? "max-w-6xl" : "max-w-4xl"} max-h-[90vh]`}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border shrink-0">
          <div className="flex items-center gap-3">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-md border ${typeColor}`}>
              {typeLabel}
            </span>
            <span className="text-gray-500 text-xs font-mono">
              #{String(doc.scan_number).padStart(4, "0")}
            </span>
            <span className="text-gray-600 text-xs">{formatDate(doc.analyzed_at)}</span>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex min-h-0">

          {/* Left — image + details */}
          <div className={`flex flex-col overflow-y-auto transition-all duration-300
                           ${chatOpen ? "w-80 shrink-0 border-r border-brand-border" : "flex-1"}`}>
            <div className={`grid min-h-0 ${chatOpen ? "flex-col" : "md:grid-cols-2"} gap-0`}>

              {/* Image */}
              <div className={`flex items-center justify-center bg-black/20
                               ${chatOpen ? "border-b border-brand-border min-h-40" : "border-b md:border-b-0 md:border-r border-brand-border min-h-48"}`}>
                {doc.image_b64 ? (
                  <img
                    src={`data:image/jpeg;base64,${doc.image_b64}`}
                    alt="Сканиран документ"
                    className={`object-contain p-3 ${chatOpen ? "max-h-48 w-full" : "max-w-full max-h-[50vh]"}`}
                  />
                ) : (
                  <span className="text-gray-600 text-sm">Без изображение</span>
                )}
              </div>

              {/* Details */}
              <div className="p-5 flex flex-col gap-3">
                {analysis.vendor_or_parties && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Страни / Издател</p>
                    <p className="text-white text-sm">{analysis.vendor_or_parties}</p>
                  </div>
                )}
                <div className="flex gap-5">
                  {analysis.date && (
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Дата</p>
                      <p className="text-white text-sm">{analysis.date}</p>
                    </div>
                  )}
                  {analysis.total_amount && (
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Стойност</p>
                      <p className="text-white text-sm">{analysis.total_amount}</p>
                    </div>
                  )}
                </div>
                {analysis.fuel_data && (
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 grid grid-cols-2 gap-x-3 gap-y-1">
                    {analysis.fuel_data.plate_number && (
                      <div><span className="text-gray-500 text-xs">Рег. №: </span>
                        <span className="text-amber-300 text-xs font-mono">{analysis.fuel_data.plate_number}</span></div>
                    )}
                    {analysis.fuel_data.fuel_type && (
                      <div><span className="text-gray-500 text-xs">Гориво: </span>
                        <span className="text-amber-300 text-xs">{analysis.fuel_data.fuel_type}</span></div>
                    )}
                    {analysis.fuel_data.quantity_liters != null && (
                      <div><span className="text-gray-500 text-xs">Литри: </span>
                        <span className="text-amber-300 text-xs">{analysis.fuel_data.quantity_liters} л</span></div>
                    )}
                    {analysis.fuel_data.price_per_liter != null && (
                      <div><span className="text-gray-500 text-xs">Цена/л: </span>
                        <span className="text-amber-300 text-xs">{analysis.fuel_data.price_per_liter} лв</span></div>
                    )}
                  </div>
                )}
                {analysis.warnings && (
                  <div className="rounded-lg border border-orange-500/30 bg-orange-500/10 p-3">
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Предупреждения</p>
                    <p className="text-orange-300 text-sm">{analysis.warnings}</p>
                  </div>
                )}
                {!chatOpen && analysis.summary && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Резюме</p>
                    <p className="text-gray-300 text-sm leading-relaxed">{analysis.summary}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right — chat panel */}
          <AnimatePresence>
            {chatOpen && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 flex flex-col min-w-0 overflow-hidden"
              >
                <div className="flex-1 flex flex-col p-5 gap-4 overflow-hidden">
                  <h3 className="text-sm font-semibold text-gray-300 shrink-0">Архивар — AI Агент</h3>

                  {/* Quick questions — shown only before first message */}
                  {chatLog.length === 0 && !chatLoading && (
                    <div className="flex flex-col gap-2 shrink-0">
                      {quickQuestions.map(q => (
                        <button
                          key={q}
                          onClick={() => handleAsk(q)}
                          className="text-left px-3 py-2 rounded-lg text-sm
                                     bg-black/20 border border-brand-border text-gray-300
                                     hover:border-brand-green/50 hover:text-white transition-all"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Chat log */}
                  <div className="flex-1 overflow-y-auto flex flex-col gap-3 min-h-0">
                    <AnimatePresence>
                      {chatLog.map((msg, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex flex-col gap-1.5"
                        >
                          <p className="text-xs text-gray-500">
                            <span className="text-brand-green font-medium">Въпрос:</span> {msg.question}
                          </p>
                          <div className="bg-black/20 border border-brand-border rounded-lg p-3
                                          text-sm text-gray-100 leading-relaxed whitespace-pre-wrap">
                            {msg.answer}
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {chatLoading && (
                      <p className="text-brand-green text-sm animate-pulse font-mono">Gemini отговаря...</p>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input */}
                  <form
                    className="flex gap-2 shrink-0"
                    onSubmit={e => { e.preventDefault(); handleAsk(input); }}
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="Напишете въпрос..."
                      maxLength={1000}
                      className="flex-1 bg-black/20 border border-brand-border rounded-lg
                                 px-4 py-2.5 text-sm text-white placeholder-gray-500
                                 focus:outline-none focus:border-brand-green/60 transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading || !input.trim()}
                      className="px-4 py-2.5 rounded-lg bg-brand-green/20 border border-brand-green/40
                                 text-brand-green text-sm font-medium hover:bg-brand-green/30
                                 disabled:opacity-40 transition-all"
                    >
                      ↵
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-brand-border shrink-0">
          <button
            onClick={handleExportPdf}
            className="px-4 py-2 rounded-lg text-sm border border-brand-border text-gray-400
                       hover:border-gray-500 hover:text-white transition-colors"
          >
            Изтегли PDF
          </button>
          {!chatOpen && (
            <button
              onClick={handleOpenChat}
              disabled={restoring}
              className="px-4 py-2 rounded-lg text-sm font-medium
                         bg-brand-green/20 border border-brand-green/40 text-brand-green
                         hover:bg-brand-green/30 disabled:opacity-50 transition-colors"
            >
              {restoring ? "Зареждане..." : "Отвори в архивара"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
