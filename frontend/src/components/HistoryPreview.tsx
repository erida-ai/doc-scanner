import { apiFetch } from "../api";
import type { ArchivedDocument } from "../types";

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
  doc:       ArchivedDocument;
  onClose:   () => void;
  onRestore: () => void;
}

export function HistoryPreview({ doc, onClose, onRestore }: Props) {
  const { analysis } = doc;
  const typeKey   = analysis.document_type || "generic";
  const typeLabel = TYPE_LABELS[typeKey] ?? typeKey;
  const typeColor = TYPE_COLORS[typeKey] ?? TYPE_COLORS.generic;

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
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col
                      bg-brand-panel border border-brand-border rounded-2xl overflow-hidden shadow-2xl">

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
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid md:grid-cols-2 gap-0 min-h-0">

            {/* Image */}
            <div className="border-b md:border-b-0 md:border-r border-brand-border
                            flex items-center justify-center bg-black/20 min-h-48">
              {doc.image_b64 ? (
                <img
                  src={`data:image/jpeg;base64,${doc.image_b64}`}
                  alt="Сканиран документ"
                  className="max-w-full max-h-[50vh] object-contain p-4"
                />
              ) : (
                <span className="text-gray-600 text-sm">Без изображение</span>
              )}
            </div>

            {/* Details */}
            <div className="p-6 flex flex-col gap-4">
              {analysis.vendor_or_parties && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Страни / Издател</p>
                  <p className="text-white text-sm">{analysis.vendor_or_parties}</p>
                </div>
              )}

              <div className="flex gap-6">
                {analysis.date && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Дата</p>
                    <p className="text-white text-sm">{analysis.date}</p>
                  </div>
                )}
                {analysis.total_amount && (
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Стойност</p>
                    <p className="text-white text-sm">{analysis.total_amount}</p>
                  </div>
                )}
              </div>

              {analysis.fuel_data && (
                <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 grid grid-cols-2 gap-x-4 gap-y-1">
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
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Предупреждения</p>
                  <p className="text-orange-300 text-sm">{analysis.warnings}</p>
                </div>
              )}

              {analysis.summary && (
                <div>
                  <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Резюме</p>
                  <p className="text-gray-300 text-sm leading-relaxed">{analysis.summary}</p>
                </div>
              )}
            </div>
          </div>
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
          <button
            onClick={() => { onClose(); onRestore(); }}
            className="px-4 py-2 rounded-lg text-sm font-medium
                       bg-brand-green/20 border border-brand-green/40 text-brand-green
                       hover:bg-brand-green/30 transition-colors"
          >
            Отвори в архивара
          </button>
        </div>
      </div>
    </div>
  );
}
