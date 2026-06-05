// Типовете съответстват 1:1 на Pydantic моделите в backend/models.py

export interface DocumentField {
  label: string;
  value: string;
}

export interface DocumentAnalysis {
  document_type:   string;
  summary:         string | null;
  fields:          DocumentField[];
  quick_questions: string[];
}

export interface AnalyzeResponse {
  session_id:      string;
  analysis:        DocumentAnalysis;
  quick_questions: string[];
  scan_number:     number;
}

export interface ChatMessage {
  question: string;
  answer:   string;
}

export interface ArchivedDocument {
  id:           string;
  user_id:      string;
  analyzed_at:  string;
  scan_number:  number;
  analysis:     DocumentAnalysis;
  image_b64?:   string;
}

export interface HistoryResponse {
  documents: ArchivedDocument[];
  total:     number;
}
