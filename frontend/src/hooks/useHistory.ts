import { useCallback, useRef, useState } from "react";
import { apiFetch } from "../api";
import type { ArchivedDocument, DocumentAnalysis, HistoryResponse } from "../types";

const PAGE_SIZE = 20;

export function useHistory() {
  const [documents, setDocuments] = useState<ArchivedDocument[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(false);
  const skipRef                   = useRef(0);

  const fetchHistory = useCallback(async (reset = true, q = "") => {
    setLoading(true);
    if (reset) skipRef.current = 0;
    try {
      const qs  = q ? `&q=${encodeURIComponent(q)}` : "";
      const res = await apiFetch(`/api/history?limit=${PAGE_SIZE}&skip=${skipRef.current}${qs}`);
      const data: HistoryResponse = await res.json();
      setDocuments(prev => reset ? data.documents : [...prev, ...data.documents]);
      skipRef.current += data.documents.length;
      setTotal(data.total);
    } catch {
      // keep existing state on error
    } finally {
      setLoading(false);
    }
  }, []);

  const restoreDocument = useCallback(async (docId: string): Promise<{
    sessionId:      string;
    analysis:       DocumentAnalysis;
    quickQuestions: string[];
  } | null> => {
    try {
      const res = await apiFetch(`/api/history/${docId}/restore`, { method: "POST" });
      if (!res.ok) return null;
      const data = await res.json();
      return {
        sessionId:      data.session_id,
        analysis:       data.analysis,
        quickQuestions: data.quick_questions,
      };
    } catch {
      return null;
    }
  }, []);

  const deleteDocument = useCallback(async (docId: string) => {
    try {
      await apiFetch(`/api/history/${docId}`, { method: "DELETE" });
      setDocuments(prev => prev.filter(d => d.id !== docId));
      setTotal(prev => prev - 1);
      skipRef.current = Math.max(0, skipRef.current - 1);
    } catch {
      // keep existing state on error
    }
  }, []);

  const clearHistory = useCallback(async () => {
    try {
      await apiFetch("/api/history", { method: "DELETE" });
      setDocuments([]);
      setTotal(0);
      skipRef.current = 0;
    } catch {
      // keep existing state on error
    }
  }, []);

  return { documents, total, loading, fetchHistory, restoreDocument, deleteDocument, clearHistory };
}
