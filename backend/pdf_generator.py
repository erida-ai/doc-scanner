import io
import pathlib
import tempfile
from datetime import datetime

import fpdf as _fpdf_pkg
from fpdf import FPDF

from backend.models import DocumentAnalysis


def _resolve_fonts() -> tuple[str, str]:
    candidates = [
        (
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ),
        (
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ),
    ]
    for regular, bold in candidates:
        if pathlib.Path(regular).exists() and pathlib.Path(bold).exists():
            return regular, bold
    font_dir = pathlib.Path(_fpdf_pkg.__file__).parent / "fonts"
    return str(font_dir / "DejaVuSans.ttf"), str(font_dir / "DejaVuSans.ttf")


FONT_PATH, FONT_BOLD = _resolve_fonts()


def generate(analysis: DocumentAnalysis, image_bytes: bytes, scan_number: int) -> bytes:
    scan_date = datetime.now().strftime("%d.%m.%Y  %H:%M")
    doc_type  = analysis.document_type or "Документ"
    summary   = analysis.summary or "—"

    pdf = FPDF(format="A4")
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    pdf.add_font("Arial", style="",  fname=FONT_PATH)
    pdf.add_font("Arial", style="B", fname=FONT_BOLD)

    page_w = pdf.w - 2 * pdf.l_margin

    # ── Заглавие ────────────────────────────────────────────────────────────
    pdf.set_font("Arial", style="B", size=16)
    pdf.cell(page_w, 10, "ДИГИТАЛЕН АРХИВАР", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_draw_color(0, 200, 120)
    pdf.set_line_width(0.8)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + page_w, pdf.get_y())
    pdf.ln(5)

    # ── Мета информация ──────────────────────────────────────────────────────
    def meta_row(label: str, value: str) -> None:
        pdf.set_font("Arial", style="B", size=10)
        pdf.cell(45, 7, label, new_x="RIGHT", new_y="TOP")
        pdf.set_font("Arial", style="",  size=10)
        pdf.cell(page_w - 45, 7, value, new_x="LMARGIN", new_y="NEXT")

    meta_row("Тип документ:",      doc_type)
    meta_row("Дата на сканиране:", scan_date)
    meta_row("Пореден номер:",     f"#{scan_number:04d}")

    pdf.ln(3)
    pdf.set_draw_color(180, 180, 180)
    pdf.set_line_width(0.3)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + page_w, pdf.get_y())
    pdf.ln(6)

    def _sep():
        pdf.ln(4)
        pdf.set_draw_color(180, 180, 180)
        pdf.set_line_width(0.3)
        pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + page_w, pdf.get_y())
        pdf.ln(6)

    # ── Динамични атрибути ───────────────────────────────────────────────────
    if analysis.fields:
        pdf.set_font("Arial", style="B", size=11)
        pdf.cell(page_w, 7, "Атрибути:", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(2)
        for field in analysis.fields:
            pdf.set_font("Arial", style="B", size=10)
            pdf.cell(55, 6, f"{field.label}:", new_x="RIGHT", new_y="TOP")
            pdf.set_font("Arial", style="", size=10)
            pdf.set_text_color(50, 50, 50)
            pdf.cell(page_w - 55, 6, field.value, new_x="LMARGIN", new_y="NEXT")
            pdf.set_text_color(0, 0, 0)
        _sep()

    # ── Описание ─────────────────────────────────────────────────────────────
    pdf.set_font("Arial", style="B", size=11)
    pdf.cell(page_w, 7, "Описание:", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(2)
    pdf.set_font("Arial", style="", size=10)
    pdf.set_text_color(50, 50, 50)
    pdf.multi_cell(page_w, 6, summary)
    pdf.set_text_color(0, 0, 0)

    pdf.ln(6)
    pdf.set_draw_color(180, 180, 180)
    pdf.set_line_width(0.3)
    pdf.line(pdf.l_margin, pdf.get_y(), pdf.l_margin + page_w, pdf.get_y())
    pdf.ln(6)

    # ── Оригинален документ ──────────────────────────────────────────────────
    pdf.set_font("Arial", style="B", size=11)
    pdf.cell(page_w, 7, "Оригинален документ:", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(3)

    with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
        tmp.write(image_bytes)
        tmp_path = tmp.name

    available_h = pdf.h - pdf.get_y() - pdf.b_margin - 5
    pdf.image(tmp_path, x=pdf.l_margin, y=pdf.get_y(), w=page_w, h=min(available_h, 180))

    pathlib.Path(tmp_path).unlink(missing_ok=True)

    buf = io.BytesIO()
    pdf.output(buf)
    return buf.getvalue()
