import { useState, useCallback } from "react";
import type {
  AnalyzeResponse,
  ChatMessage,
  DocumentAnalysis,
} from "../types";

type SessionState =
  | { phase: "idle" }
  | { phase: "scanning" }
  | { phase: "result"; sessionId: string; analysis: DocumentAnalysis; quickQuestions: string[]; demoMode: boolean }
  | { phase: "error"; message: string };

export function useSession() {
  const [state, setState] = useState<SessionState>({ phase: "idle" });
  const [chatLog, setChatLog]     = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  const analyze = useCallback(async (imageBlob: Blob) => {
    setState({ phase: "scanning" });
    setChatLog([]);

    const form = new FormData();
    form.append("file", imageBlob, "scan.jpg");

    try {
      const res  = await fetch("/api/analyze", { method: "POST", body: form });
      if (!res.ok) throw new Error((await res.json()).detail ?? "Грешка при анализ.");
      const data: AnalyzeResponse = await res.json();
      setState({
        phase:          "result",
        sessionId:      data.session_id,
        analysis:       data.analysis,
        quickQuestions: data.quick_questions,
        demoMode:       data.demo_mode,
      });
    } catch (err) {
      setState({ phase: "error", message: String(err) });
    }
  }, []);

  const ask = useCallback(async (question: string) => {
    if (state.phase !== "result") return;
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ session_id: state.sessionId, question }),
      });
      const data = await res.json();
      setChatLog((prev) => [...prev, { question, answer: data.answer }]);
    } finally {
      setChatLoading(false);
    }
  }, [state]);

  const exportPdf = useCallback(async () => {
    if (state.phase !== "result") return;
    const res = await fetch(`/api/export/${state.sessionId}`);
    if (!res.ok) return;
    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = `arhiv-${state.sessionId.slice(0, 8)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const reset = useCallback(() => {
    setState({ phase: "idle" });
    setChatLog([]);
  }, []);

  return { state, chatLog, chatLoading, analyze, ask, exportPdf, reset };
}
