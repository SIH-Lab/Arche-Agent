from typing import Any


def calculate_deterministic_lead_score(
    criteria: list[dict[str, Any]],
    criteria_assessments: dict[str, dict[str, Any]],
    strong_threshold: int = 80,
    potential_threshold: int = 60,
    weak_threshold: int = 40,
) -> dict[str, Any]:
    """
    Deterministic Python Lead Scoring Engine.
    Never lets the LLM invent or independently compute the final numeric score.

    Formula:
      Final Score = Sum(Criterion Score * Criterion Weight) / 100

    Unknown evidence handling:
      - Unknown criteria do NOT receive a fabricated 0 or inflated score;
        `raw_score` stays None, `missing_info_indicator = True`, and
        `evidence_coverage_pct` reports what share of ICP weight has verified/evaluated evidence.
    """
    total_weighted = 0.0
    evaluated_weight = 0
    total_weight = sum(int(c["weight"]) for c in criteria) or 100
    unknown_count = 0
    breakdown: list[dict[str, Any]] = []

    for crit in criteria:
        key = crit["criterion_key"]
        label = crit["label"]
        weight = int(crit["weight"])
        assessment = criteria_assessments.get(key) or {}
        ev_status = assessment.get("evidence_status", "Unknown")
        raw_score = assessment.get("raw_score")

        if ev_status == "Unknown" or raw_score is None:
            unknown_count += 1
            weighted_contrib = 0.0
            missing_indicator = True
            clean_score = None
        else:
            clean_score = round(max(0.0, min(100.0, float(raw_score))), 2)
            weighted_contrib = round((clean_score * weight) / 100.0, 2)
            total_weighted += weighted_contrib
            evaluated_weight += weight
            missing_indicator = ev_status == "Unsupported" and False

        breakdown.append(
            {
                "criterion_key": key,
                "criterion_label": label,
                "weight": weight,
                "raw_score": clean_score,
                "weighted_contribution": weighted_contrib,
                "evidence_status": ev_status,
                "supporting_evidence_refs": assessment.get("supporting_evidence_refs", []),
                "missing_info_indicator": missing_indicator,
                "explanation": assessment.get("explanation", "No evidence available."),
                "decider_confidence": assessment.get("confidence"),
            }
        )

    final_score = round(total_weighted, 2)
    coverage_pct = round((evaluated_weight / total_weight) * 100.0, 1) if total_weight > 0 else 0.0

    if final_score >= strong_threshold:
        classification = "Strong fit"
    elif final_score >= potential_threshold:
        classification = "Potential fit"
    elif final_score >= weak_threshold:
        classification = "Weak fit"
    else:
        classification = "Poor fit"

    return {
        "final_score": final_score,
        "fit_classification": classification,
        "evidence_coverage_pct": coverage_pct,
        "unknown_criteria_count": unknown_count,
        "criteria_breakdown": breakdown,
    }
