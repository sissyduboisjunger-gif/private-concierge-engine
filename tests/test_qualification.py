from fastapi.testclient import TestClient

from app.main import app
from app.rules.presets import PRESETS
from app.rules.qualification import evaluate_lead
from app.schemas.lead import LeadExtraction


def make_full_lead(**overrides) -> LeadExtraction:
    data = {
        "service_interest": "Longevity protocol",
        "location": "Miami, FL",
        "budget_usd": 15_000,
        "timeline_months": 2,
        "consultation_fee_accepted": True,
        "decision_maker": True,
    }
    data.update(overrides)
    return LeadExtraction(**data)


# --- AURELIA CLINIC (8 cenários) ---

def test_aurelia_qualified_ideal():
    res = evaluate_lead(make_full_lead(), PRESETS["aurelia_clinic"])
    assert res.status == "Qualified"
    assert res.next_best_action == "propose_consultation_slots"


def test_aurelia_exact_min_budget_boundary():
    res = evaluate_lead(make_full_lead(budget_usd=10_000), PRESETS["aurelia_clinic"])
    assert res.status == "Qualified"


def test_aurelia_borderline_budget_80_pct():
    res = evaluate_lead(make_full_lead(budget_usd=8_000), PRESETS["aurelia_clinic"])
    assert res.status == "Human review"
    assert res.criteria_results["budget"].startswith("Borderline")


def test_aurelia_below_borderline_budget_is_not_a_fit():
    res = evaluate_lead(make_full_lead(budget_usd=7_999), PRESETS["aurelia_clinic"])
    assert res.status == "Not a fit"
    assert res.next_best_action == "polite_decline"


def test_aurelia_exact_timeline_boundary():
    res = evaluate_lead(make_full_lead(timeline_months=6), PRESETS["aurelia_clinic"])
    assert res.status == "Qualified"


def test_aurelia_out_of_timeline_window():
    res = evaluate_lead(make_full_lead(timeline_months=7), PRESETS["aurelia_clinic"])
    assert res.status == "Human review"
    assert res.criteria_results["timeline"].startswith("Out of window")


def test_aurelia_declined_consultation_fee():
    res = evaluate_lead(make_full_lead(consultation_fee_accepted=False), PRESETS["aurelia_clinic"])
    assert res.status == "Not a fit"
    assert res.criteria_results["consultation_fee"] == "Not met (declined fee)"


def test_aurelia_outside_coverage_area():
    res = evaluate_lead(make_full_lead(location="Orlando, FL"), PRESETS["aurelia_clinic"])
    assert res.status == "Not a fit"
    assert res.criteria_results["location"] == "Not met (Orlando, FL)"


# --- VANGUARD, STERLING & MERCER (8 cenários) ---

def test_vanguard_law_qualified():
    lead = make_full_lead(service_interest="M&A restructuring", location="Manhattan, NYC", budget_usd=25_000)
    res = evaluate_lead(lead, PRESETS["vanguard_law"])
    assert res.status == "Qualified"


def test_vanguard_law_non_decision_maker_routes_to_human():
    lead = make_full_lead(service_interest="Corporate litigation", location="NYC", budget_usd=40_000, decision_maker=False)
    res = evaluate_lead(lead, PRESETS["vanguard_law"])
    assert res.status == "Human review"
    assert res.criteria_results["decision_maker"] == "Not authorized"


def test_sterling_wealth_qualified():
    lead = make_full_lead(service_interest="Estate trust", location="Palm Beach, FL", budget_usd=1_000_000, timeline_months=12)
    res = evaluate_lead(lead, PRESETS["sterling_wealth"])
    assert res.status == "Qualified"


def test_sterling_wealth_borderline_aum():
    lead = make_full_lead(service_interest="Wealth advisory", location="Naples, FL", budget_usd=850_000)
    res = evaluate_lead(lead, PRESETS["sterling_wealth"])
    assert res.status == "Human review"


def test_sterling_wealth_low_aum_not_a_fit():
    lead = make_full_lead(service_interest="Wealth advisory", location="Miami, FL", budget_usd=500_000)
    res = evaluate_lead(lead, PRESETS["sterling_wealth"])
    assert res.status == "Not a fit"


def test_mercer_realty_zero_fee_auto_met():
    lead = make_full_lead(
        service_interest="Waterfront penthouse",
        location="Miami Beach, FL",
        budget_usd=3_000_000,
        timeline_months=12,
        consultation_fee_accepted=None,
    )
    res = evaluate_lead(lead, PRESETS["mercer_realty"])
    assert res.status == "Qualified"
    assert res.criteria_results["consultation_fee"] == "Met"


def test_mercer_realty_borderline_budget():
    lead = make_full_lead(service_interest="Villa", location="Coral Gables, FL", budget_usd=1_600_000)
    res = evaluate_lead(lead, PRESETS["mercer_realty"])
    assert res.status == "Human review"


def test_mercer_realty_outside_coverage():
    lead = make_full_lead(service_interest="Condo", location="Tampa, FL", budget_usd=3_000_000)
    res = evaluate_lead(lead, PRESETS["mercer_realty"])
    assert res.status == "Not a fit"


# --- PRIORIDADES, CONTRADIÇÕES & EDGE CASES (7 cenários) ---

def test_human_handoff_overrides_everything():
    lead = make_full_lead(human_handoff_requested=True)
    res = evaluate_lead(lead, PRESETS["aurelia_clinic"])
    assert res.status == "Human review"
    assert res.next_best_action == "handoff_to_human"


def test_contradiction_with_note_asks_clarification():
    lead = make_full_lead(contradiction_detected=True, contradiction_note="Said $5k earlier and $20k now")
    res = evaluate_lead(lead, PRESETS["aurelia_clinic"])
    assert res.status == "Needs more information"
    assert res.next_best_action.startswith("clarify_contradiction:")


def test_contradiction_without_note_does_not_block():
    lead = make_full_lead(contradiction_detected=True, contradiction_note=None)
    res = evaluate_lead(lead, PRESETS["aurelia_clinic"])
    assert res.status == "Qualified"


def test_not_a_fit_takes_precedence_over_missing_fields():
    lead = LeadExtraction(service_interest="Filler", location="Miami, FL", budget_usd=500)
    res = evaluate_lead(lead, PRESETS["aurelia_clinic"])
    assert res.status == "Not a fit"


def test_single_missing_field_asks_next_missing():
    lead = make_full_lead(consultation_fee_accepted=None)
    res = evaluate_lead(lead, PRESETS["aurelia_clinic"])
    assert res.status == "Needs more information"
    assert res.next_best_action == "ask_next_missing_field: consultation_fee"


def test_empty_lead_asks_service_interest_first():
    res = evaluate_lead(LeadExtraction(), PRESETS["aurelia_clinic"])
    assert res.status == "Needs more information"
    assert res.next_best_action == "ask_next_missing_field: service_interest"


def test_immediate_timeline_zero_months_is_qualified():
    res = evaluate_lead(make_full_lead(timeline_months=0), PRESETS["aurelia_clinic"])
    assert res.status == "Qualified"


# --- API & BANCO (3 cenários) ---

def test_api_health_and_presets():
    with TestClient(app) as client:
        assert client.get("/health").status_code == 200
        presets = client.get("/api/v1/presets").json()
        assert len(presets) == 4


def test_api_stage_override_syncs_status_and_rejects_invalid():
    with TestClient(app) as client:
        leads = client.get("/api/v1/leads?preset_id=aurelia_clinic").json()
        target_id = leads[0]["id"]

        bad = client.patch(f"/api/v1/leads/{target_id}/stage", json={"pipeline_stage": "invalid_stage"})
        assert bad.status_code == 400

        ok = client.patch(f"/api/v1/leads/{target_id}/stage", json={"pipeline_stage": "human_review"})
        assert ok.status_code == 200
        assert ok.json()["qualification_status"] == "Human review"


def test_api_idempotency_key_deduplicates(monkeypatch):
    def fake_process_turn(history, state, preset):
        lead = make_full_lead()
        return ("Thank you.", lead, evaluate_lead(lead, preset))

    monkeypatch.setattr("app.main.conversation_engine.process_turn", fake_process_turn)

    with TestClient(app) as client:
        payload = {
            "preset_id": "aurelia_clinic",
            "message": "Interested in longevity in Miami, $20k, next month, accept $500 fee, I decide.",
            "idempotency_key": "test-idem-key-001",
            "full_name": "@test.idem",
        }
        r1 = client.post("/api/v1/chat/message", json=payload)
        assert r1.status_code == 200
        assert r1.json()["qualification_status"] == "Qualified"

        r2 = client.post("/api/v1/chat/message", json=payload)
        assert r2.status_code == 200
        assert r2.json().get("duplicate_ignored") is True