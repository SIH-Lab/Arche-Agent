import re
from typing import Any


def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def verify_quotation_in_source(quotation: str, source_text: str) -> tuple[bool, float]:
    """
    Deterministic source-text quotation matcher.
    Checks whether `quotation` appears verbatim (modulo whitespace/punctuation normalization)
    in `source_text`. Never accepts semantic similarity alone as verified quotation proof.
    """
    q = quotation.strip().strip('"').strip("'")
    if len(q) < 8 or not source_text.strip():
        return False, 0.0

    q_norm = _norm(q)
    s_norm = _norm(source_text)
    if q_norm in s_norm:
        return True, 1.0

    q_alnum = re.sub(r"[^\w\s]", "", q_norm)
    s_alnum = re.sub(r"[^\w\s]", "", s_norm)
    if len(q_alnum) >= 12 and q_alnum in s_alnum:
        return True, 0.95

    return False, 0.0


def verify_claims_against_sources(
    claims: list[dict[str, Any]],
    source_text: str,
    default_url: str = "",
    default_title: str = "Supplied Company Source",
    default_source_type: str = "supplied_text",
) -> dict[str, Any]:
    """
    Verify candidate evidence claims produced by the Research LLM against raw retrieved text.
    Returns verified evidence records + summary metrics (never fabricates URLs or quotes).
    """
    verified_records: list[dict[str, Any]] = []
    verified_count = 0
    unsupported_count = 0
    conflicting_count = 0

    for item in claims:
        quote = (item.get("exact_quotation") or "").strip()
        claim = (item.get("claim") or "").strip()
        ev_type = item.get("evidence_type") or "direct"
        src_url = (item.get("source_url") or default_url or "").strip()
        src_title = (item.get("source_title") or default_title).strip()

        matched, score = verify_quotation_in_source(quote, source_text)
        if ev_type == "contradictory" and matched:
            status = "Conflicting"
            conflicting_count += 1
        elif matched:
            status = "Verified"
            verified_count += 1
        else:
            status = "Unsupported"
            unsupported_count += 1

        verified_records.append(
            {
                "source_url": src_url,
                "source_title": src_title,
                "source_type": default_source_type,
                "excerpt": quote or claim,
                "exact_quotation": quote,
                "claim_referenced": claim,
                "evidence_type": ev_type if matched else "absent",
                "verification_status": status,
                "retrieval_score": score,
            }
        )

    total = len(verified_records)
    if total == 0:
        lead_ev_status = "Unsupported"
    elif conflicting_count > 0:
        lead_ev_status = "Conflicting"
    elif verified_count == total:
        lead_ev_status = "Verified"
    elif verified_count > 0:
        lead_ev_status = "Partially Verified"
    else:
        lead_ev_status = "Unsupported"

    return {
        "records": verified_records,
        "verified_count": verified_count,
        "unsupported_count": unsupported_count,
        "conflicting_count": conflicting_count,
        "lead_evidence_status": lead_ev_status,
    }
