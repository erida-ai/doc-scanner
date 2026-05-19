import { motion } from "framer-motion";
import type { DocumentAnalysis } from "../../types";

interface Props { analysis: DocumentAnalysis }

const TYPE_ICONS: Record<string, string> = {
  contract: "📄",
  invoice:  "🧾",
  generic:  "📋",
};

interface RowProps { label: string; value: string | null | undefined }

function Row({ label, value }: RowProps) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 py-3 border-b border-brand-border last:border-0">
      <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}

export function StandardResult({ analysis }: Props) {
  const icon = TYPE_ICONS[analysis.document_type] ?? "📋";
  const typeLabel: Record<string, string> = {
    contract: "Договор",
    invoice:  "Фактура",
    generic:  "Документ",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">{icon}</span>
        <h3 className="text-xl font-bold text-white">
          {typeLabel[analysis.document_type] ?? "Документ"}
        </h3>
      </div>

      <div className="bg-brand-panel rounded-xl border border-brand-border divide-y divide-brand-border px-4">
        <Row label="Страни / Организации" value={analysis.vendor_or_parties} />
        <Row label="Дата"                 value={analysis.date} />
        <Row label="Стойност"             value={analysis.total_amount} />
      </div>

      {/* Резюме */}
      <div className="bg-blue-950/40 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-100 leading-relaxed">
        <p className="text-xs text-blue-400 uppercase tracking-wider mb-2">Резюме</p>
        {analysis.summary}
      </div>

      {/* Предупреждения */}
      {analysis.warnings && analysis.warnings.toLowerCase() !== "няма" && (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-300 text-sm leading-relaxed">
          <p className="font-semibold mb-1">⚠ Внимание</p>
          {analysis.warnings}
        </div>
      )}
    </motion.div>
  );
}
