// Типовете съответстват 1:1 на Pydantic моделите в backend/models.py

export interface ExpenseAnalysis {
  merchant_name:  string | null;
  date:           string | null;
  total_amount:   number | null;
  vat_amount:     number | null;
  currency:       string | null;
  category:       string | null;
  notes:          string | null;
  auto_approved:  boolean;
}

export interface BatchExpenseItem {
  filename: string;
  expense:  ExpenseAnalysis | null;
  error:    string | null;
}

export interface BatchExpenseResponse {
  batch_id: string;
  results:  BatchExpenseItem[];
}

export interface ScanExpenseItem {
  session_id: string;
  expense:    ExpenseAnalysis;
}

export interface ExpenseResponse {
  batch_id: string;
  results:  ScanExpenseItem[];
}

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
  vendor_or_parties: string;
  date:              string | null;
  total_amount:      string | null;
  summary:           string;
  warnings:          string;
  fuel_data:         FuelData | null;
}

export interface AnalyzeResponse {
  session_id:      string;
  analysis:        DocumentAnalysis;
  quick_questions: string[];
}

export interface ChatResponse {
  answer: string;
}

export interface HealthResponse {
  model: string;
  document_types: Array<{
    type_id:      string;
    display_name: string;
    questions:    string[];
  }>;
}

export interface ChatMessage {
  question: string;
  answer:   string;
}
