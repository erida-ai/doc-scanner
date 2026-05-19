import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ScanOverlay({ onComplete }) {
    return (_jsxs("div", { className: "absolute inset-0 overflow-hidden rounded-xl pointer-events-none", children: [_jsx("div", { className: "absolute inset-0 bg-brand-green/10" }), _jsx("div", { className: "absolute left-0 right-0 h-0.5 bg-brand-green shadow-[0_0_12px_4px_rgba(0,255,136,0.7)] animate-scan-line", style: { top: 0 }, onAnimationEnd: onComplete }), [
                "top-2 left-2 border-t-2 border-l-2",
                "top-2 right-2 border-t-2 border-r-2",
                "bottom-2 left-2 border-b-2 border-l-2",
                "bottom-2 right-2 border-b-2 border-r-2",
            ].map((cls, i) => (_jsx("div", { className: `absolute w-6 h-6 border-brand-green ${cls}` }, i))), _jsx("div", { className: "absolute bottom-4 left-0 right-0 flex justify-center", children: _jsx("span", { className: "text-brand-green text-sm font-mono tracking-widest animate-pulse", children: "\u0410\u041D\u0410\u041B\u0418\u0417\u0418\u0420\u0410\u041C..." }) })] }));
}
