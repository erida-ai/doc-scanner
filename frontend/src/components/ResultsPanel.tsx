import type { DocumentAnalysis } from "../types";
import { StandardResult } from "./results/StandardResult";

interface Props {
  analysis: DocumentAnalysis;
}

export function ResultsPanel({ analysis }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-200">Резултат</h2>
      <StandardResult analysis={analysis} />
    </div>
  );
}
