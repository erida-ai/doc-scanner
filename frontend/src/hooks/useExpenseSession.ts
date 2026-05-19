import { useState, useCallback } from "react";
import type { ExpenseAnalysis, ExpenseResponse } from "../types";

type ExpenseState =
  | { phase: "idle" }
  | { phase: "scanning" }
  | { phase: "result"; sessionId: string; expense: ExpenseAnalysis }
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
      setState({ phase: "result", sessionId: data.session_id, expense: data.expense });
    } catch (err) {
      setState({ phase: "error", message: String(err) });
    }
  }, []);

  const exportCsv = useCallback(async () => {
    if (state.phase !== "result") return;
    const res = await fetch(`/api/expenses/export/${state.sessionId}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `razhod-${state.sessionId.slice(0, 8)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const reset = useCallback(() => {
    setState({ phase: "idle" });
  }, []);

  return { state, analyze, exportCsv, reset };
}
