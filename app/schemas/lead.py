from typing import Optional
from pydantic import BaseModel, Field


class LeadExtraction(BaseModel):
    service_interest: Optional[str] = Field(
        default=None,
        description="Specific treatment, legal matter, advisory goal, or property interest.",
    )
    location: Optional[str] = Field(
        default=None,
        description="City or metro area mentioned by the client.",
    )
    budget_usd: Optional[int] = Field(
        default=None,
        description="Estimated investment, retainer, asset, or purchase budget in USD.",
    )
    timeline_months: Optional[int] = Field(
        default=None,
        description="Desired start timeline converted into months (e.g., 'next month' -> 1, 'immediately' -> 0).",
    )
    timeline_text: Optional[str] = Field(
        default=None,
        description="Raw timeline phrase stated by the client.",
    )
    consultation_fee_accepted: Optional[bool] = Field(
        default=None,
        description="True if the client explicitly agrees to the private consultation fee/retainer (or if fee is $0).",
    )
    decision_maker: Optional[bool] = Field(
        default=None,
        description="True if the client is the primary decision-maker or authorized representative.",
    )
    client_goals_summary: Optional[str] = Field(
        default=None,
        description="One concise sentence summarizing the client's objective for the Pre-Consultation Dossier.",
    )
    human_handoff_requested: bool = Field(
        default=False,
        description="True if the client explicitly asks to speak with a human specialist.",
    )
    contradiction_detected: bool = Field(
        default=False,
        description="True if the client contradicts previously stated facts.",
    )
    contradiction_note: Optional[str] = Field(
        default=None,
        description="Short note explaining the contradiction to clarify.",
    )
    missing_fields: list[str] = Field(
        default_factory=list,
        description=(
            "List of required fields still missing from: "
            "['service_interest', 'location', 'budget_usd', 'timeline_months', 'consultation_fee_accepted', 'decision_maker']."
        ),
    )