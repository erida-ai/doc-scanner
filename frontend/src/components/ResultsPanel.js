import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FuelResult } from "./results/FuelResult";
import { StandardResult } from "./results/StandardResult";
export function ResultsPanel({ analysis }) {
    const Component = analysis.fuel_data ? FuelResult : StandardResult;
    return (_jsxs("div", { className: "flex flex-col gap-4", children: [_jsx("h2", { className: "text-lg font-semibold text-gray-200", children: "\u0420\u0435\u0437\u0443\u043B\u0442\u0430\u0442" }), _jsx(Component, { analysis: analysis })] }));
}
