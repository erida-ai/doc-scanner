import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from "framer-motion";
function Metric({ label, value }) {
    return (_jsxs("div", { className: "bg-brand-dark rounded-lg p-4 flex flex-col gap-1", children: [_jsx("span", { className: "text-xs text-gray-400 uppercase tracking-wider", children: label }), _jsx("span", { className: "text-xl font-bold text-brand-green", children: value })] }));
}
function fmt(n, suffix = "") {
    return n != null ? `${n}${suffix}` : "—";
}
export function FuelResult({ analysis }) {
    const fd = analysis.fuel_data;
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 }, className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "text-2xl", children: "\u26FD" }), _jsx("h3", { className: "text-xl font-bold text-white", children: "\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u0441 \u0433\u043E\u0440\u0438\u0432\u043E" }), fd.fuel_type && (_jsx("span", { className: "ml-auto px-3 py-1 rounded-full text-sm font-medium bg-brand-green/20 text-brand-green border border-brand-green/30", children: fd.fuel_type }))] }), _jsxs("div", { className: "grid grid-cols-3 gap-3", children: [_jsx(Metric, { label: "\u0420\u0435\u0433. \u2116", value: fd.plate_number ?? "—" }), _jsx(Metric, { label: "\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E", value: fmt(fd.quantity_liters, " л") }), _jsx(Metric, { label: "\u0426\u0435\u043D\u0430 / \u043B\u0438\u0442\u044A\u0440", value: fmt(fd.price_per_liter, " лв.") })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsx(Metric, { label: "\u041E\u0431\u0449\u0430 \u0441\u0443\u043C\u0430", value: analysis.total_amount ?? "—" }), _jsx(Metric, { label: "\u0414\u0414\u0421 (20%)", value: fd.vat_amount != null ? `${fd.vat_amount} лв.` : "—" })] }), _jsxs("div", { className: "bg-brand-panel rounded-xl border border-brand-border p-4 flex flex-col gap-2 text-sm", children: [_jsx(Row, { label: "\u0411\u0435\u043D\u0437\u0438\u043D\u043E\u0441\u0442\u0430\u043D\u0446\u0438\u044F", value: fd.station_name }), _jsx(Row, { label: "\u0410\u0434\u0440\u0435\u0441", value: fd.station_address }), _jsx(Row, { label: "\u0411\u043E\u043D \u2116", value: fd.receipt_number }), _jsx(Row, { label: "\u0414\u0430\u0442\u0430", value: analysis.date })] }), analysis.warnings && analysis.warnings.toLowerCase() !== "няма" && (_jsxs("div", { className: "rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-yellow-300 text-sm", children: ["\u26A0 ", analysis.warnings] }))] }));
}
function Row({ label, value }) {
    return (_jsxs("div", { className: "flex justify-between gap-4", children: [_jsx("span", { className: "text-gray-400", children: label }), _jsx("span", { className: "text-white font-medium text-right", children: value ?? "—" })] }));
}
