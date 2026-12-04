from typing import Literal
from pydantic import BaseModel

from app.rules.presets import PracticePreset
from app.schemas.lead import LeadExtraction

QualificationStatus = Literal[
    "Qualified",
    "Needs more information",
    "Not a fit",
    "Human review",
]


class QualificationResult(BaseModel):
    status: QualificationStatus
    criteria_results: dict[str, str]
    next_best_action: str
    reasoning: str


def evaluate_lead(lead: LeadExtraction, preset: PracticePreset) -> QualificationResult:
    criteria: dict[str, str] = {}

    if not lead.service_interest:
        criteria["service_interest"] = "Not provided"
    else:
        criteria["service_interest"] = "Met"

    if not lead.location:
        criteria["location"] = "Not provided"
    elif any(area in lead.location.lower() for area in preset.allowed_locations):
        criteria["location"] = "Met"
    else:
        criteria["location"] = f"Not met ({lead.location})"

    if lead.budget_usd is None:
        criteria["budget"] = "Not provided"
    elif lead.budget_usd >= preset.min_budget_usd:
        criteria["budget"] = "Met"
    elif lead.budget_usd >= int(preset.min_budget_usd * 0.8):
        criteria["budget"] = f"Borderline (${lead.budget_usd:,})"
    else:
        criteria["budget"] = f"Not met (${lead.budget_usd:,} < ${preset.min_budget_usd:,})"

    if lead.timeline_months is None:
        criteria["timeline"] = "Not provided"
    elif lead.timeline_months <= preset.max_timeline_months:
        criteria["timeline"] = "Met"
    else:
        criteria["timeline"] = f"Out of window ({lead.timeline_months} mo)"

    if preset.consultation_fee_usd == 0:
        criteria["consultation_fee"] = "Met"
    elif lead.consultation_fee_accepted is None:
        criteria["consultation_fee"] = "Not provided"
    elif lead.consultation_fee_accepted:
        criteria["consultation_fee"] = "Met"
    else:
        criteria["consultation_fee"] = "Not met (declined fee)"

    if lead.decision_maker is None:
        criteria["decision_maker"] = "Not provided"
    elif lead.decision_maker:
        criteria["decision_maker"] = "Met"
    else:
        criteria["decision_maker"] = "Not authorized"

    if lead.human_handoff_requested:
        return QualificationResult(
            status="Human review",
            criteria_results=criteria,
            next_best_action="handoff_to_human",
            reasoning=f"Client requested direct contact with a {preset.advisor_title}.",
        )

    if lead.contradiction_detected and lead.contradiction_note:
        return QualificationResult(
            status="Needs more information",
            criteria_results=criteria,
            next_best_action=f"clarify_contradiction: {lead.contradiction_note}",
            reasoning="Contradictory information detected; polite clarification required.",
        )

    if (
        criteria["location"].startswith("Not met")
        or criteria["budget"].startswith("Not met")
        or criteria["consultation_fee"].startswith("Not met")
    ):
        return QualificationResult(
            status="Not a fit",
            criteria_results=criteria,
            next_best_action="polite_decline",
            reasoning=f"Core commercial threshold for {preset.brand_name} was not met.",
        )

    if (
        criteria["budget"].startswith("Borderline")
        or criteria["timeline"].startswith("Out of window")
        or criteria["decision_maker"] == "Not authorized"
    ):
        return QualificationResult(
            status="Human review",
            criteria_results=criteria,
            next_best_action="route_to_human_review",
            reasoning="Edge case (borderline investment, extended timeline, or non-decision-maker).",
        )

    pending = [k for k, v in criteria.items() if v == "Not provided"]
    if pending:
        return QualificationResult(
            status="Needs more information",
            criteria_results=criteria,
            next_best_action=f"ask_next_missing_field: {pending[0]}",
            reasoning=f"Gathering remaining qualification details: {', '.join(pending)}.",
        )

    return QualificationResult(
        status="Qualified",
        criteria_results=criteria,
        next_best_action="propose_consultation_slots",
        reasoning=f"All {preset.brand_name} commercial and consultation criteria met.",
    )