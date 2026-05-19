import { motion } from "framer-motion";
import type { DocumentAnalysis } from "../../types";

interface Props { analysis: DocumentAnalysis }

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-brand-dark rounded-lg p-4 flex flex-col gap-1">
      <span className="text-xs text-gray-400 uppercase tracking-wider">{label}</span>
      <span className="text-xl font-bold text-brand-green">{value}</span>
    </div>
  );
}

function fmt(n: number | null, suffix = "") {
  return n != null ? `${n}${suffix}` : "—";
}

export function FuelResult({ analysis }: Props) {
  const fd = analysis.fuel_data!;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-2">
        <span className="text-2xl">⛽</span>
        <h3 className="text-xl font-bold text-white">Зареждане с гориво</h3>
        {fd.fuel_type && (
          <span className="ml-auto px-3 py-1 rounded-full text-sm font-medium bg-brand-green/20 text-brand-green border border-brand-green/30">
            {fd.fuel_type}
          </span>
        )}
      </div>

      {/* Основни метрики */}
      <div className="grid grid-cols-3 gap-3">
        <Metric label="Рег. №"       value={fd.plate_number    ?? "—"} />
        <Metric label="Количество"   value={fmt(fd.quantity_liters, " л")} />
        <Metric label="Цена / литър" value={fmt(fd.price_per_liter, " лв.")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Metric label="Обща сума" value={analysis.total_amount ?? "—"} />
        <Metric label="ДДС (20%)" value={fd.vat_amount != null ? `${fd.vat_amount} лв.` : "—"} />
      </div>

      {/* Детайли за обекта */}
      <div className="bg-brand-panel rounded-xl border border-brand-border p-4 flex flex-col gap-2 text-sm">
        <Row label="Бензиностанция" value={fd.station_name} />
        <Row label="Адрес"         value={fd.station_address} />
        <Row label="Бон №"         value={fd.receipt_number} />
        <Row label="Дата"          value={analysis.date} />
      </div>

      {analysis.warnings && analysis.warnings.toLowerCase() !== "няма" && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-yellow-300 text-sm">
          ⚠ {analysis.warnings}
        </div>
      )}
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-gray-400">{label}</span>
      <span className="text-white font-medium text-right">{value ?? "—"}</span>
    </div>
  );
}
