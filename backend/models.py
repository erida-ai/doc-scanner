from pydantic import BaseModel
from typing import Optional


class ExpenseAnalysis(BaseModel):
    document_type:  Optional[str]   = None  # "receipt" | "invoice" | "unsupported"
    merchant_name:  Optional[str]   = None
    date:           Optional[str]   = None
    total_amount:   Optional[float] = None
    vat_amount:     Optional[float] = None
    currency:       Optional[str]   = None  # "BGN" | "EUR" | "USD" | ...
    category:       Optional[str]   = None
    notes:          Optional[str]   = None
    auto_approved:  bool            = False


class FuelData(BaseModel):
    plate_number:    Optional[str]   = None
    fuel_type:       Optional[str]   = None
    quantity_liters: Optional[float] = None
    price_per_liter: Optional[float] = None
    station_name:    Optional[str]   = None
    station_address: Optional[str]   = None
    receipt_number:  Optional[str]   = None
    vat_amount:      Optional[float] = None


class DocumentAnalysis(BaseModel):
    document_type:     str            = "Документ"
    vendor_or_parties: Optional[str] = None
    date:              Optional[str] = None
    total_amount:      Optional[str] = None
    summary:           Optional[str] = None
    warnings:          Optional[str] = None
    fuel_data:         Optional[FuelData] = None
