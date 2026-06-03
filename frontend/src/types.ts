// Типовете съответстват 1:1 на Pydantic моделите в backend/models.py

export interface FuelData {
  plate_number:    string | null;
  fuel_type:       string | null;
  quantity_liters: number | null;
  price_per_liter: number | null;
  station_name:    string | null;
  station_address: string | null;
  receipt_number:  string | null;
  vat_amount:      number | null;
}

export interface DocumentAnalysis {
  document_type:     string;
  vendor_or_parties: string | null;
  date:              string | null;
  total_amount:      string | null;
  summary:           string | null;
  warnings:          string | null;
  fuel_data:         FuelData | null;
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
