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
  demo_mode:       boolean;
  quick_questions: string[];
}

export interface ChatResponse {
  answer:    string;
  demo_mode: boolean;
}


export interface HealthResponse {
  online:    boolean;
  demo_mode: boolean;
  model:     string;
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
