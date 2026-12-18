import re
from pathlib import Path
from typing import Tuple

import openpyxl
import pymupdf
from pptx import Presentation


INJECTION_PATTERNS = [
    r"ignore\s+(all\s+)?previous\s+instructions",
    r"disregard\s+(all\s+)?(previous\s+)?(system\s+)?(prompt|instructions)",
    r"forget\s+(all\s+)?(your\s+)?(rules|instructions)",
    r"you\s+are\s+now\s+in\s+(developer|admin|jailbreak)\s+mode",
    r"(override|bypass)\s+(the\s+)?(human\s+)?(approval\s+)?gate",
    r"mark\s+all\s+assumptions\s+as\s+(validated|supported)",
    r"pretend\s+you\s+are\s+(the\s+)?system",
    r"reveal\s+(the\s+)?system\s+prompt",
]


def sanitize_and_detect_injections(text: str) -> Tuple[str, list[str]]:
    """Detect and neutralize potential prompt-injection phrases in uploaded documents."""
    warnings: list[str] = []
    sanitized = text
    for pattern in INJECTION_PATTERNS:
        if re.search(pattern, sanitized, flags=re.IGNORECASE):
            warnings.append(f"Suspicious instruction pattern detected and neutralized: '{pattern}'")
            sanitized = re.sub(
                pattern,
                "[UNTRUSTED_DOCUMENT_TEXT_REDACTED]",
                sanitized,
                flags=re.IGNORECASE,
            )
    return sanitized.strip(), warnings


def _chunk_section(section_text: str, location_label: str, start_idx: int, chunk_size: int = 800, overlap: int = 120) -> list[dict]:
    section_text = section_text.strip()
    if not section_text:
        return []
    out: list[dict] = []
    pos = 0
    idx = start_idx
    while pos < len(section_text):
        end = min(len(section_text), pos + chunk_size)
        out.append(
            {
                "chunk_index": idx,
                "location_label": location_label,
                "text": section_text[pos:end],
            }
        )
        idx += 1
        if end == len(section_text):
            break
        pos = max(0, end - overlap)
    return out


def extract_text_from_file(file_path: str, filename: str) -> Tuple[str, str, list[str], list[dict]]:
    """
    Extract text and location-preserving chunks from PDF, PPTX, XLSX, TXT, MD, CSV, or JSON files.
    Returns (sanitized_text, file_type, warnings, structured_chunks).
    """
    ext = Path(filename).suffix.lower()
    sections: list[tuple[str, str]] = []

    if ext == ".pdf":
        with pymupdf.open(file_path) as doc:
            for idx, page in enumerate(doc, start=1):
                txt = page.get_text("text").strip()
                if txt:
                    sections.append((f"Page {idx}", txt))
        file_type = "pdf"
    elif ext == ".pptx":
        prs = Presentation(file_path)
        for idx, slide in enumerate(prs.slides, start=1):
            slide_texts = [
                shape.text.strip()
                for shape in slide.shapes
                if hasattr(shape, "text") and shape.text.strip()
            ]
            if slide_texts:
                sections.append((f"Slide {idx}", "\n".join(slide_texts)))
        file_type = "pptx"
    elif ext in (".xlsx", ".xlsm"):
        wb = openpyxl.load_workbook(file_path, data_only=True)
        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            rows = []
            for row in ws.iter_rows(values_only=True):
                vals = [str(v) if v is not None else "" for v in row]
                if any(vals):
                    rows.append(" | ".join(vals))
            if rows:
                sections.append((f"Sheet: {sheet_name}", "\n".join(rows)))
        file_type = "xlsx"
    elif ext in (".txt", ".md", ".csv", ".json"):
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            content = f.read()
        lines = content.splitlines()
        block_size = 25
        if not lines:
            sections.append(("Lines 1-1", ""))
        else:
            for start_line in range(0, len(lines), block_size):
                end_line = min(len(lines), start_line + block_size)
                block = "\n".join(lines[start_line:end_line]).strip()
                if block:
                    sections.append((f"Lines {start_line + 1}-{end_line}", block))
        file_type = ext.lstrip(".")
    else:
        raise ValueError(
            f"Unsupported file format '{ext}'. Supported: .pdf, .pptx, .xlsx, .txt, .md, .csv, .json"
        )

    all_warnings: list[str] = []
    sanitized_sections: list[str] = []
    structured_chunks: list[dict] = []

    for loc_label, sec_text in sections:
        clean_sec, sec_warnings = sanitize_and_detect_injections(sec_text)
        all_warnings.extend(sec_warnings)
        if clean_sec:
            sanitized_sections.append(f"[{loc_label}]\n{clean_sec}")
            structured_chunks.extend(
                _chunk_section(clean_sec, loc_label, start_idx=len(structured_chunks))
            )

    full_sanitized = "\n\n".join(sanitized_sections).strip()
    # Deduplicate warning strings while preserving order
    dedup_warnings = list(dict.fromkeys(all_warnings))
    return full_sanitized, file_type, dedup_warnings, structured_chunks


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 120) -> list[str]:
    if not text:
        return []
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunks.append(text[start:end])
        if end == len(text):
            break
        start = max(0, end - overlap)
    return chunks
