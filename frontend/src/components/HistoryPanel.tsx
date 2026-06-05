import { useState } from "react";
import { motion } from "framer-motion";
import { apiFetch } from "../api";
import { HistoryPreview } from "./HistoryPreview";
import type { ArchivedDocument } from "../types";

const TYPE_LABELS: Record<string, string> = {
  contract:     "Договор",
  invoice:      "Фактура",
  fuel_receipt: "Гориво",
  generic:      "Касова бележка",
};

const TYPE_COLORS: Record<string, string> = {
  contract:     "bg-blue-500/15 text-blue-300 border-blue-500/30",
  invoice:      "bg-violet-500/15 text-violet-300 border-violet-500/30",
  fuel_receipt: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  generic:      "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("bg-BG", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

interface Props {
  documents:      ArchivedDocument[];
  total:          number;
  loading:        boolean;
  onLoadMore:     (q: string) => void;
  onClearHistory: () => void;
  onSearch:       (q: string) => void;
}

export function HistoryPanel({ documents, total, loading, onLoadMore, onClearHistory, onSearch }: Props) {
  const [previewDoc,     setPreviewDoc]     = useState<ArchivedDocument | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [confirmClear,   setConfirmClear]   = useState(false);
  const [query,       setQuery]       = useState("");
  const [activeQuery, setActiveQuery] = useState("");

  const handleSearch = () => {
    setActiveQuery(query);
    onSearch(query);
  };

  const handleClearSearch = () => {
    setQuery("");
    setActiveQuery("");
    onSearch("");
  };

  const handleItemClick = async (docId: string) => {
    setLoadingPreview(true);
    try {
      const res = await apiFetch(`/api/history/${docId}`);
      if (res.ok) setPreviewDoc(await res.json());
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleClearConfirmed = () => {
    setConfirmClear(false);
    onClearHistory();
  };

  const hasMore = documents.length < total;
  const isEmpty = !loading && documents.length === 0;

  return (
    <>
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">

          {/* Toolbar */}
          <div className="flex items-center justify-between mb-4 gap-4">
            <div className="flex items-center gap-2 flex-1">
              <p className="text-gray-600 text-xs shrink-0">{total} документа</p>
              <form
                className="flex items-center gap-2 flex-1 max-w-sm"
                onSubmit={e => { e.preventDefault(); handleSearch(); }}
              >
                <input
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Търси по ключова дума..."
                  className="flex-1 bg-brand-panel border border-brand-border rounded-lg
                             px-3 py-1.5 text-xs text-white placeholder-gray-500
                             focus:outline-none focus:border-brand-green/50 transition-colors"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg text-xs border border-brand-border text-gray-400
                             hover:border-brand-green/50 hover:text-white transition-colors shrink-0"
                >
                  Търси
                </button>
                {query && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="px-3 py-1.5 rounded-lg text-xs border border-brand-border text-gray-500
                               hover:text-white transition-colors shrink-0"
                  >
                    Изчисти
                  </button>
                )}
              </form>
            </div>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-xs">Сигурен ли си? Всички записи ще бъдат изтрити.</span>
                <button
                  onClick={handleClearConfirmed}
                  className="px-3 py-1 rounded-lg text-xs border border-red-500/50 text-red-400
                             hover:bg-red-500/10 transition-colors"
                >
                  Изтрий
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1 rounded-lg text-xs border border-brand-border text-gray-500
                             hover:text-white transition-colors"
                >
                  Отказ
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="px-3 py-1 rounded-lg text-xs border border-brand-border text-gray-500
                           hover:border-red-500/40 hover:text-red-400 transition-colors"
              >
                Изчисти историята
              </button>
            )}
          </div>

          {/* List / empty states */}
          {loading && documents.length === 0 && (
            <div className="flex justify-center py-12 text-gray-600 text-sm">Зареждане...</div>
          )}

          {isEmpty && activeQuery && (
            <div className="flex justify-center py-12 text-gray-500 text-sm">
              Няма резултати за „{activeQuery}".
            </div>
          )}

          {isEmpty && !query && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-brand-panel border border-brand-border flex items-center justify-center">
                <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75a2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
              </div>
              <p className="text-gray-500 text-sm">Все още няма архивирани документи.</p>
              <p className="text-gray-600 text-xs">Сканирайте документ и той ще се появи тук.</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {documents.map((doc, i) => {
              const typeKey   = doc.analysis.document_type || "generic";
              const typeLabel = TYPE_LABELS[typeKey] ?? typeKey;
              const typeColor = TYPE_COLORS[typeKey] ?? TYPE_COLORS.generic;

              return (
                <motion.button
                  key={doc.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => handleItemClick(doc.id)}
                  disabled={loadingPreview}
                  className="w-full text-left rounded-xl border border-brand-border bg-brand-panel
                             px-5 py-4 hover:border-brand-green/40 hover:bg-brand-green/5
                             transition-all duration-150 group disabled:opacity-50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-md border ${typeColor}`}>
                        {typeLabel}
                      </span>
                      <span className="text-white text-sm truncate group-hover:text-brand-green transition-colors">
                        {doc.analysis.vendor_or_parties || "—"}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-gray-500 text-xs font-mono">
                        #{String(doc.scan_number).padStart(4, "0")}
                      </div>
                      <div className="text-gray-600 text-xs mt-0.5">
                        {formatDate(doc.analyzed_at)}
                      </div>
                    </div>
                  </div>

                  {(doc.analysis.date || doc.analysis.total_amount) && (
                    <div className="flex gap-4 mt-2 pl-1">
                      {doc.analysis.date && (
                        <span className="text-gray-600 text-xs">Дата: {doc.analysis.date}</span>
                      )}
                      {doc.analysis.total_amount && (
                        <span className="text-gray-600 text-xs">Стойност: {doc.analysis.total_amount}</span>
                      )}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => onLoadMore(query)}
                disabled={loading}
                className="px-6 py-2 rounded-lg border border-brand-border text-gray-400 text-sm
                           hover:border-gray-500 hover:text-white transition-colors disabled:opacity-50"
              >
                {loading ? "Зареждане..." : `Зареди още (${total - documents.length} останали)`}
              </button>
            </div>
          )}
        </div>
      </div>

      {previewDoc && (
        <HistoryPreview
          doc={previewDoc}
          onClose={() => setPreviewDoc(null)}
        />
      )}
    </>
  );
}
