import { motion } from "framer-motion";
import type { DocumentAnalysis } from "../../types";

interface Props { analysis: DocumentAnalysis }

export function StandardResult({ analysis }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">📋</span>
        <h3 className="text-xl font-bold text-white">{analysis.document_type}</h3>
      </div>

      {analysis.fields.length > 0 && (
        <div className="bg-brand-panel rounded-xl border border-brand-border divide-y divide-brand-border px-4">
          {analysis.fields.map(field => (
            <div key={field.label} className="flex flex-col gap-1 py-3">
              <span className="text-xs text-gray-400 uppercase tracking-wider">{field.label}</span>
              <span className="text-white font-medium">{field.value}</span>
            </div>
          ))}
        </div>
      )}

      {analysis.summary && (
        <div className="bg-blue-950/40 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-100 leading-relaxed">
          <p className="text-xs text-blue-400 uppercase tracking-wider mb-2">Резюме</p>
          {analysis.summary}
        </div>
      )}
    </motion.div>
  );
}
