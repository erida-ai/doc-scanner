import { useState, useCallback } from "react";
import type {
  ExpenseResponse,
  ScanExpenseItem,
  BatchExpenseItem,
  BatchExpenseResponse,
} from "../types";

type ExpenseState =
  | { phase: "idle" }
  | { phase: "scanning" }
  | { phase: "result"; batchId: string; items: ScanExpenseItem[] }
  | { phase: "batch-scanning"; total: number }
  | { phase: "batch-result"; batchId: string; results: BatchExpenseItem[] }
  | { phase: "error"; message: string };

export function useExpenseSession() {
  const [state, setState] = useState<ExpenseState>({ phase: "idle" });

  const analyze = useCallback(async (imageBlob: Blob) => {
    setState({ phase: "scanning" });

    const form = new FormData();
    form.append("file", imageBlob, "scan.jpg");

    try {
      const res = await fetch("/api/expenses/analyze", { method: "POST", body: form });
      if (!res.ok) throw new Error((await res.json()).detail ?? "Грешка при анализ.");
      const data: ExpenseResponse = await res.json();
      setState({ phase: "result", batchId: data.batch_id, items: data.results });
    } catch (err) {
      setState({ phase: "error", message: String(err) });
    }
  }, []);

  const analyzeBatch = useCallback(async (files: File[]) => {
    setState({ phase: "batch-scanning", total: files.length });

    const form = new FormData();
    files.forEach(f => form.append("files", f));

    try {
      const res = await fetch("/api/expenses/analyze-batch", { method: "POST", body: form });
      if (!res.ok) throw new Error((await res.json()).detail ?? "Грешка при batch анализ.");
      const data: BatchExpenseResponse = await res.json();
      setState({ phase: "batch-result", batchId: data.batch_id, results: data.results });
    } catch (err) {
      setState({ phase: "error", message: String(err) });
    }
  }, []);

  const exportCsv = useCallback(async () => {
    if (state.phase !== "result") return;
    const res = await fetch(`/api/expenses/export-batch/${state.batchId}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `razhod-${state.batchId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const exportBatchCsv = useCallback(async () => {
    if (state.phase !== "batch-result") return;
    const res = await fetch(`/api/expenses/export-batch/${state.batchId}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `batch-${state.batchId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const reset = useCallback(() => {
    setState({ phase: "idle" });
  }, []);

  return { state, analyze, analyzeBatch, exportCsv, exportBatchCsv, reset };
}
