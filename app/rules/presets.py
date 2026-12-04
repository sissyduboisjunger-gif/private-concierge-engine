from pydantic import BaseModel


class PracticePreset(BaseModel):
    id: str
    brand_name: str
    specialty: str
    city: str
    allowed_locations: list[str]
    min_budget_usd: int
    budget_label: str
    consultation_fee_usd: int
    max_timeline_months: int
    ideal_services: list[str]
    advisor_title: str


PRESETS: dict[str, PracticePreset] = {
    "aurelia_clinic": PracticePreset(
        id="aurelia_clinic",
        brand_name="AURELIA",
        specialty="Private Longevity & Aesthetic Medicine",
        city="Miami, FL",
        allowed_locations=[
            "miami", "miami beach", "brickell", "coral gables",
            "coconut grove", "key biscayne", "bal harbour", "fisher island",
        ],
        min_budget_usd=10_000,
        budget_label="Treatment Plan Investment",
        consultation_fee_usd=500,
        max_timeline_months=6,
        ideal_services=["longevity", "aesthetic", "regenerative", "hormone", "facelift", "laser", "anti-aging", "skin"],
        advisor_title="Medical Director",
    ),
    "vanguard_law": PracticePreset(
        id="vanguard_law",
        brand_name="VANGUARD & CO.",
        specialty="Private Client & Corporate Law",
        city="New York, NY",
        allowed_locations=["new york", "nyc", "manhattan", "brooklyn", "greenwich", "tri-state"],
        min_budget_usd=25_000,
        budget_label="Legal Retainer Budget",
        consultation_fee_usd=750,
        max_timeline_months=6,
        ideal_services=["m&a", "corporate", "trust", "estate", "tax", "litigation", "structuring", "contract"],
        advisor_title="Managing Partner",
    ),
    "sterling_wealth": PracticePreset(
        id="sterling_wealth",
        brand_name="STERLING PRIVATE",
        specialty="Wealth Management & Estate Advisory",
        city="Palm Beach, FL",
        allowed_locations=["palm beach", "miami", "boca raton", "florida", "naples"],
        min_budget_usd=1_000_000,
        budget_label="Investable Assets",
        consultation_fee_usd=1_000,
        max_timeline_months=12,
        ideal_services=["wealth", "portfolio", "estate", "tax", "insurance", "trust", "retirement", "advisory"],
        advisor_title="Senior Wealth Advisor",
    ),
    "mercer_realty": PracticePreset(
        id="mercer_realty",
        brand_name="MERCER ESTATES",
        specialty="Luxury Private Brokerage",
        city="Miami, FL",
        allowed_locations=["miami", "miami beach", "coral gables", "coconut grove", "key biscayne", "palm beach"],
        min_budget_usd=2_000_000,
        budget_label="Acquisition Budget",
        consultation_fee_usd=0,
        max_timeline_months=12,
        ideal_services=["penthouse", "waterfront", "villa", "estate", "condo", "buy", "acquire", "investment"],
        advisor_title="Private Client Broker",
    ),
}


def get_preset(preset_id: str) -> PracticePreset:
    return PRESETS.get(preset_id, PRESETS["aurelia_clinic"])