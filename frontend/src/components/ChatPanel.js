import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
export function ChatPanel({ quickQuestions, chatLog, loading, onAsk }) {
    const [input, setInput] = useState("");
    function handleQuick(q) {
        onAsk(q);
    }
    function handleSubmit(e) {
        e.preventDefault();
        if (input.trim()) {
            onAsk(input.trim());
            setInput("");
        }
    }
    return (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-200", children: "\u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u0432\u044A\u043F\u0440\u043E\u0441" }), _jsx("div", { className: "grid grid-cols-1 gap-2", children: quickQuestions.map((q) => (_jsx("button", { onClick: () => handleQuick(q), disabled: loading, className: "text-left px-4 py-3 rounded-lg text-sm\n                       bg-brand-panel border border-brand-border text-gray-300\n                       hover:border-brand-green/50 hover:text-white\n                       disabled:opacity-40 disabled:cursor-not-allowed\n                       transition-all duration-150", children: q }, q))) }), _jsxs("form", { onSubmit: handleSubmit, className: "flex gap-2", children: [_jsx("input", { type: "text", value: input, onChange: (e) => setInput(e.target.value), placeholder: "\u0418\u043B\u0438 \u043D\u0430\u043F\u0438\u0448\u0435\u0442\u0435 \u0441\u0432\u043E\u0439 \u0432\u044A\u043F\u0440\u043E\u0441...", maxLength: 1000, className: "flex-1 bg-brand-panel border border-brand-border rounded-lg\n                     px-4 py-3 text-sm text-white placeholder-gray-500\n                     focus:outline-none focus:border-brand-green/60\n                     transition-colors" }), _jsx("button", { type: "submit", disabled: loading || !input.trim(), className: "px-4 py-3 rounded-lg bg-brand-green/20 border border-brand-green/40\n                     text-brand-green text-sm font-medium\n                     hover:bg-brand-green/30 disabled:opacity-40\n                     transition-all", children: "\u21B5" })] }), _jsxs("div", { className: "flex flex-col gap-3 max-h-60 overflow-y-auto", children: [loading && (_jsx("div", { className: "text-brand-green text-sm animate-pulse font-mono", children: "Gemini \u043E\u0442\u0433\u043E\u0432\u0430\u0440\u044F..." })), _jsx(AnimatePresence, { children: [...chatLog].reverse().map((msg, i) => (_jsxs(motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, className: "flex flex-col gap-1.5", children: [_jsxs("p", { className: "text-xs text-gray-400", children: [_jsx("span", { className: "text-brand-green font-medium", children: "\u0412\u044A\u043F\u0440\u043E\u0441:" }), " ", msg.question] }), _jsx("div", { className: "bg-brand-panel border border-brand-border rounded-lg p-3 text-sm text-gray-100 leading-relaxed whitespace-pre-wrap", children: msg.answer })] }, i))) })] })] }));
}
