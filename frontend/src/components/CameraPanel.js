import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useCamera } from "../hooks/useCamera";
import { ScanOverlay } from "./ScanOverlay";
export function CameraPanel({ onCapture, scanning }) {
    const { videoRef, state, error, start, capture } = useCamera();
    const [showScan, setShowScan] = useState(false);
    useEffect(() => {
        start();
    }, [start]);
    useEffect(() => {
        if (scanning)
            setShowScan(true);
    }, [scanning]);
    function handleCapture() {
        const blob = capture();
        if (blob)
            onCapture(blob);
    }
    return (_jsxs("div", { className: "flex flex-col gap-4 h-full", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-200", children: "\u041F\u043E\u0441\u0442\u0430\u0432\u0435\u0442\u0435 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430 \u043F\u043E\u0434 \u043A\u0430\u043C\u0435\u0440\u0430\u0442\u0430" }), _jsxs("div", { className: "relative flex-1 rounded-xl overflow-hidden bg-brand-panel border border-brand-border min-h-[340px]", children: [state === "active" ? (_jsx("video", { ref: videoRef, autoPlay: true, playsInline: true, muted: true, className: "w-full h-full object-cover" })) : state === "error" ? (_jsx("div", { className: "flex items-center justify-center h-full text-red-400 text-sm px-6 text-center", children: error })) : (_jsx("div", { className: "flex items-center justify-center h-full text-gray-500 text-sm", children: "\u0417\u0430\u0440\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043A\u0430\u043C\u0435\u0440\u0430\u0442\u0430..." })), state === "active" && !showScan && (_jsx("div", { className: "absolute inset-8 border-2 border-dashed border-brand-green/40 rounded-lg pointer-events-none" })), showScan && (_jsx(ScanOverlay, { onComplete: () => setShowScan(false) }))] }), _jsx("button", { onClick: handleCapture, disabled: state !== "active" || scanning, className: "w-full py-4 rounded-xl text-lg font-bold tracking-wider\n                   bg-brand-green text-brand-dark\n                   hover:bg-green-400 active:scale-95\n                   disabled:opacity-40 disabled:cursor-not-allowed\n                   transition-all duration-150", children: scanning ? "АНАЛИЗИРАМ..." : "ДИГИТАЛИЗИРАЙ" })] }));
}
