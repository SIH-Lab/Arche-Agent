import csv
import io
import ipaddress
import re
import socket
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urlparse

import httpx
from sqlalchemy.orm import Session

from app.models import Lead
from app.services.document_processor import sanitize_and_detect_injections


BLOCKED_DOMAINS = ("linkedin.com", "www.linkedin.com", "facebook.com", "instagram.com")


class _VisibleTextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._skip_depth = 0
        self._in_title = False
        self.title_parts: list[str] = []
        self.text_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        if t in ("script", "style", "noscript", "svg", "iframe"):
            self._skip_depth += 1
        elif t == "title":
            self._in_title = True
        elif t == "meta":
            attr_map = {k.lower(): (v or "") for k, v in attrs}
            if attr_map.get("name", "").lower() == "description" and attr_map.get("content"):
                self.text_parts.append(f"Meta Description: {attr_map['content'].strip()}")

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in ("script", "style", "noscript", "svg", "iframe") and self._skip_depth > 0:
            self._skip_depth -= 1
        elif t == "title":
            self._in_title = False

    def handle_data(self, data: str) -> None:
        if self._skip_depth > 0:
            return
        cleaned = re.sub(r"\s+", " ", data).strip()
        if not cleaned:
            return
        if self._in_title:
            self.title_parts.append(cleaned)
        else:
            self.text_parts.append(cleaned)


def normalize_domain(url_or_domain: str) -> str:
    val = (url_or_domain or "").strip().lower()
    if not val:
        return ""
    if "://" not in val:
        val = "https://" + val
    parsed = urlparse(val)
    host = (parsed.hostname or "").lower()
    if host.startswith("www."):
        host = host[4:]
    return host


def _validate_public_url(url: str) -> str:
    raw = url.strip()
    if "://" not in raw:
        raw = "https://" + raw
    parsed = urlparse(raw)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only http:// and https:// public URLs are permitted.")
    host = (parsed.hostname or "").lower()
    if not host:
        raise ValueError("Invalid URL hostname.")
    if any(host == b or host.endswith("." + b) for b in BLOCKED_DOMAINS):
        raise ValueError(
            f"Scraping '{host}' is blocked by Responsible AI & permissions policy. "
            "Use official company websites or permitted public directories."
        )
    # Basic SSRF protection: reject loopback/private/link-local IPs
    try:
        ip_str = socket.gethostbyname(host)
        ip_obj = ipaddress.ip_address(ip_str)
        if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
            raise ValueError(f"Access to non-public IP address ({ip_str}) is prohibited.")
    except socket.gaierror:
        raise ValueError(f"Could not resolve hostname '{host}'.")
    return raw


def fetch_permitted_public_url(url: str) -> dict[str, Any]:
    """Fetch a permitted public website and extract sanitized visible text."""
    safe_url = _validate_public_url(url)
    headers = {
        "User-Agent": "ArcheLeadIntelligence/2.0 (+Permitted-Public-Company-Research)",
        "Accept": "text/html,application/xhtml+xml,text/plain",
    }
    with httpx.Client(timeout=15.0, follow_redirects=True) as client:
        resp = client.get(safe_url, headers=headers)
        resp.raise_for_status()
        content_type = resp.headers.get("content-type", "").lower()
        raw_body = resp.text[:300_000]

    if "html" in content_type or "<html" in raw_body[:500].lower():
        parser = _VisibleTextExtractor()
        parser.feed(raw_body)
        title = " ".join(parser.title_parts).strip() or normalize_domain(str(resp.url))
        text_body = "\n".join(parser.text_parts)
    else:
        title = normalize_domain(str(resp.url))
        text_body = raw_body

    clean_text, warnings = sanitize_and_detect_injections(text_body)
    return {
        "final_url": str(resp.url),
        "domain": normalize_domain(str(resp.url)),
        "title": title[:250],
        "clean_text": clean_text[:12000],
        "warnings": warnings,
    }


def is_duplicate_lead(db: Session, user_id: int, company_name: str, domain: str) -> Lead | None:
    norm_name = re.sub(r"\s+", " ", company_name).strip().lower()
    existing = db.query(Lead).filter(Lead.user_id == user_id).all()
    for lead in existing:
        if domain and lead.domain and lead.domain == domain:
            return lead
        if re.sub(r"\s+", " ", lead.company_name).strip().lower() == norm_name:
            return lead
    return None


def parse_leads_csv(csv_bytes: bytes) -> tuple[list[dict[str, Any]], list[str]]:
    """
    Parse and validate CSV rows for lead discovery.
    Expected columns: company_name (required), website_url, industry, location, company_size, raw_source_text, is_synthetic
    """
    text = csv_bytes.decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames:
        raise ValueError("CSV file is empty or missing a header row.")

    normalized_fields = {f.strip().lower(): f for f in reader.fieldnames if f}
    if "company_name" not in normalized_fields and "company" not in normalized_fields and "name" not in normalized_fields:
        raise ValueError("CSV must contain a 'company_name' column.")

    def _get(row: dict[str, Any], *keys: str) -> str:
        for k in keys:
            orig = normalized_fields.get(k)
            if orig and row.get(orig) is not None:
                return str(row[orig]).strip()
        return ""

    rows: list[dict[str, Any]] = []
    errors: list[str] = []
    for idx, row in enumerate(reader, start=2):
        cname = _get(row, "company_name", "company", "name")
        if len(cname) < 2:
            errors.append(f"Row {idx}: missing or invalid company_name.")
            continue
        website = _get(row, "website_url", "website", "url", "domain")
        source_text = _get(row, "raw_source_text", "source_text", "notes", "description")
        clean_src, _ = sanitize_and_detect_injections(source_text)
        syn_raw = _get(row, "is_synthetic", "synthetic").lower()
        is_syn = syn_raw in ("true", "1", "yes", "synthetic")
        rows.append(
            {
                "company_name": cname,
                "website_url": website,
                "domain": normalize_domain(website),
                "industry": _get(row, "industry", "sector"),
                "location": _get(row, "location", "geography", "city", "country"),
                "company_size": _get(row, "company_size", "size", "employees", "students"),
                "source_reference": _get(row, "source_reference", "source") or "CSV Import",
                "raw_source_text": clean_src,
                "is_synthetic": is_syn,
            }
        )
    return rows, errors
