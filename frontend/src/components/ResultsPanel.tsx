import type { DocumentAnalysis } from "../types";
import { FuelResult }     from "./results/FuelResult";
import { StandardResult } from "./results/StandardResult";

interface Props {
  analysis:       DocumentAnalysis;
  demoMode:       boolean;
}

export function ResultsPanel({ analysis, demoMode }: Props) {
  const Component = analysis.fuel_data ? FuelResult : StandardResult;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-200">Резултат</h2>
        {demoMode && (
          <span className="px-2 py-1 rounded text-xs font-mono bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            DEMO режим
          </span>
        )}
      </div>
      <Component analysis={analysis} />
    </div>
  );
}
