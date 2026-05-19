import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
const TYPE_ICONS = {
    contract: "📄",
    invoice: "🧾",
    generic: "📋",
};
function Row({ label, value }) {
    if (!value)
        return null;
    return (_jsxs("div", { className: "flex flex-col gap-1 py-3 border-b border-brand-border last:border-0", children: [_jsx("span", { className: "text-xs text-gray-400 uppercase tracking-wider", children: label }), _jsx("span", { className: "text-white font-medium", children: value })] }));
}
export function StandardResult({ analysis }) {
    const icon = TYPE_ICONS[analysis.document_type] ?? "📋";
    const typeLabel = {
        contract: "Договор",
        invoice: "Фактура",
        generic: "Документ",
    };
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 }, className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-2xl", children: icon }), _jsx("h3", { className: "text-xl font-bold text-white", children: typeLabel[analysis.document_type] ?? "Документ" })] }), _jsxs("div", { className: "bg-brand-panel rounded-xl border border-brand-border divide-y divide-brand-border px-4", children: [_jsx(Row, { label: "\u0421\u0442\u0440\u0430\u043D\u0438 / \u041E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0446\u0438\u0438", value: analysis.vendor_or_parties }), _jsx(Row, { label: "\u0414\u0430\u0442\u0430", value: analysis.date }), _jsx(Row, { label: "\u0421\u0442\u043E\u0439\u043D\u043E\u0441\u0442", value: analysis.total_amount })] }), _jsxs("div", { className: "bg-blue-950/40 border border-blue-500/20 rounded-xl p-4 text-sm text-blue-100 leading-relaxed", children: [_jsx("p", { className: "text-xs text-blue-400 uppercase tracking-wider mb-2", children: "\u0420\u0435\u0437\u044E\u043C\u0435" }), analysis.summary] }), analysis.warnings && analysis.warnings.toLowerCase() !== "няма" && (_jsxs("div", { className: "rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-300 text-sm leading-relaxed", children: [_jsx("p", { className: "font-semibold mb-1", children: "\u26A0 \u0412\u043D\u0438\u043C\u0430\u043D\u0438\u0435" }), analysis.warnings] }))] }));
}
