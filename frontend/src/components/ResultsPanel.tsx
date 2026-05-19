import type { DocumentAnalysis } from "../types";
import { FuelResult }     from "./results/FuelResult";
import { StandardResult } from "./results/StandardResult";

interface Props {
  analysis: DocumentAnalysis;
}

export function ResultsPanel({ analysis }: Props) {
  const Component = analysis.fuel_data ? FuelResult : StandardResult;

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-200">Резултат</h2>
      <Component analysis={analysis} />
    </div>
  );
}
