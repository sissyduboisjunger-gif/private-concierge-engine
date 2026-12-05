import secrets
import string
import time
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import Base, SessionLocal, engine, get_db
from app.db.models import (
    ConsultationRequestModel,
    InvitationCodeModel,
    LeadModel,
    MessageModel,
)
from app.rules.presets import PRESETS, get_preset
from app.schemas.lead import LeadExtraction
from app.services.conversation import ConversationEngine


def seed_demo_data() -> None:
    db = SessionLocal()
    try:
        if db.query(LeadModel).count() == 0:
            demo_leads = [
                # AURELIA CLINIC
                ("aurelia_clinic", "@claire.vance", "Claire Vance", "consultation_pending", "Qualified",
                 {"service_interest": "Full-face regenerative & longevity protocol", "location": "Brickell, Miami", "budget_usd": 22000, "timeline_months": 1, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Seeking comprehensive anti-aging and regenerative laser protocol within 30 days."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "propose_consultation_slots", "All AURELIA clinical & retainer criteria met.", 1420),
                ("aurelia_clinic", "@marcus.chen", "Marcus Chen", "in_qualification", "Needs more information",
                 {"service_interest": "Hormone optimization & longevity panel", "location": "Coral Gables, FL", "budget_usd": 15000, "timeline_months": 2, "consultation_fee_accepted": None, "decision_maker": True, "client_goals_summary": "Interested in executive longevity program; confirming $500 consultation retainer."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Not provided", "decision_maker": "Met"},
                 "ask_next_missing_field: consultation_fee", "Awaiting confirmation of $500 private consultation retainer.", 1180),
                ("aurelia_clinic", "@elena.rostova", "Elena Rostova", "human_review", "Human review",
                 {"service_interest": "Bespoke aesthetic rejuvenation", "location": "Miami Beach, FL", "budget_usd": 8500, "timeline_months": 1, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Borderline investment ($8,500); accepted consultation fee and requested specialist review."},
                 {"service_interest": "Met", "location": "Met", "budget": "Borderline ($8,500)", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "route_to_human_review", "Borderline investment near $10,000 threshold.", 1350),
                ("aurelia_clinic", "@promo.hunter99", "@promo.hunter99", "closed_not_a_fit", "Not a fit",
                 {"service_interest": "Single filler touch-up", "location": "Orlando, FL", "budget_usd": 900, "timeline_months": 1, "consultation_fee_accepted": False, "decision_maker": True, "client_goals_summary": "Price shopping outside Miami coverage area and below minimum protocol threshold."},
                 {"service_interest": "Met", "location": "Not met (Orlando, FL)", "budget": "Not met ($900 < $10,000)", "timeline": "Met", "consultation_fee": "Not met (declined fee)", "decision_maker": "Met"},
                 "polite_decline", "Outside Miami coverage and below $10,000 minimum protocol.", 980),

                # VANGUARD LAW
                ("vanguard_law", "@d.kensington", "David Kensington", "consultation_pending", "Qualified",
                 {"service_interest": "Cross-border M&A & holding restructuring", "location": "Manhattan, NYC", "budget_usd": 65000, "timeline_months": 1, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Acquiring a software subsidiary; $65k retainer approved and $750 consult accepted."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "propose_consultation_slots", "All VANGUARD & CO. corporate mandate criteria met.", 1510),
                ("vanguard_law", "@sarah.alvarez", "Sarah Alvarez", "in_qualification", "Needs more information",
                 {"service_interest": "Executive employment & equity dispute", "location": "Brooklyn, NY", "budget_usd": 30000, "timeline_months": None, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Seeking counsel on partner exit; timeline confirmation pending."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Not provided", "consultation_fee": "Met", "decision_maker": "Met"},
                 "ask_next_missing_field: timeline", "Awaiting urgency and filing timeline.", 1290),
                ("vanguard_law", "@j.miller.ops", "James Miller", "human_review", "Human review",
                 {"service_interest": "Commercial lease & IP licensing", "location": "Greenwich, CT", "budget_usd": 22000, "timeline_months": 2, "consultation_fee_accepted": True, "decision_maker": False, "client_goals_summary": "In-house operations lead inquiring on behalf of CEO; requires Managing Partner review."},
                 {"service_interest": "Met", "location": "Met", "budget": "Borderline ($22,000)", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Not authorized"},
                 "route_to_human_review", "Borderline retainer and requires primary decision-maker.", 1400),
                ("vanguard_law", "@startup.founder1", "@startup.founder1", "closed_not_a_fit", "Not a fit",
                 {"service_interest": "Standard NDA template", "location": "Austin, TX", "budget_usd": 1200, "timeline_months": 1, "consultation_fee_accepted": False, "decision_maker": True, "client_goals_summary": "Low-budget document review outside NY jurisdiction."},
                 {"service_interest": "Met", "location": "Not met (Austin, TX)", "budget": "Not met ($1,200 < $25,000)", "timeline": "Met", "consultation_fee": "Not met (declined fee)", "decision_maker": "Met"},
                 "polite_decline", "Outside NY coverage and below $25,000 minimum retainer.", 1050),

                # STERLING WEALTH
                ("sterling_wealth", "@r.beaumont", "Richard Beaumont", "consultation_pending", "Qualified",
                 {"service_interest": "Multi-generational trust & tax optimization", "location": "Palm Beach, FL", "budget_usd": 4500000, "timeline_months": 2, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Post-exit liquidity event ($4.5M AUM); ready for Senior Wealth Advisor briefing."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "propose_consultation_slots", "All STERLING PRIVATE wealth thresholds met.", 1380),
                ("sterling_wealth", "@linda.hart", "Linda Hart", "in_qualification", "Needs more information",
                 {"service_interest": "Private portfolio & estate insurance", "location": "Naples, FL", "budget_usd": 1800000, "timeline_months": 3, "consultation_fee_accepted": None, "decision_maker": True, "client_goals_summary": "Evaluating estate liquidity solutions; confirming $1,000 advisory fee."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Not provided", "decision_maker": "Met"},
                 "ask_next_missing_field: consultation_fee", "Awaiting confirmation of $1,000 advisory fee.", 1210),
                ("sterling_wealth", "@t.keller", "Thomas Keller", "human_review", "Human review",
                 {"service_interest": "Retirement & business succession", "location": "Miami, FL", "budget_usd": 850000, "timeline_months": 4, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Borderline investable assets ($850k) with expected business sale next year."},
                 {"service_interest": "Met", "location": "Met", "budget": "Borderline ($850,000)", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "route_to_human_review", "Borderline AUM ($850k) near $1M threshold.", 1310),
                ("sterling_wealth", "@crypto.alex", "@crypto.alex", "closed_not_a_fit", "Not a fit",
                 {"service_interest": "Short-term stock tips", "location": "Chicago, IL", "budget_usd": 75000, "timeline_months": 1, "consultation_fee_accepted": False, "decision_maker": True, "client_goals_summary": "Below $1M investable asset minimum and outside Florida coverage."},
                 {"service_interest": "Met", "location": "Not met (Chicago, IL)", "budget": "Not met ($75,000 < $1,000,000)", "timeline": "Met", "consultation_fee": "Not met (declined fee)", "decision_maker": "Met"},
                 "polite_decline", "Below $1M AUM minimum and outside Florida.", 990),

                # MERCER REALTY
                ("mercer_realty", "@v.montgomery", "Victoria Montgomery", "consultation_pending", "Qualified",
                 {"service_interest": "Waterfront penthouse acquisition", "location": "Miami Beach, FL", "budget_usd": 5200000, "timeline_months": 3, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Cash buyer seeking off-market waterfront penthouse in Miami Beach ($5.2M)."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "propose_consultation_slots", "All MERCER ESTATES acquisition criteria met.", 1440),
                ("mercer_realty", "@henrique.silva", "Henrique Silva", "in_qualification", "Needs more information",
                 {"service_interest": "Private villa in Coral Gables", "location": "Coral Gables, FL", "budget_usd": 3100000, "timeline_months": None, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Relocating family to Coral Gables; confirming target closing timeline."},
                 {"service_interest": "Met", "location": "Met", "budget": "Met", "timeline": "Not provided", "consultation_fee": "Met", "decision_maker": "Met"},
                 "ask_next_missing_field: timeline", "Awaiting target acquisition timeline.", 1160),
                ("mercer_realty", "@nina.patel", "Nina Patel", "human_review", "Human review",
                 {"service_interest": "Luxury condo investment", "location": "Coconut Grove, FL", "budget_usd": 1750000, "timeline_months": 6, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Borderline acquisition budget ($1.75M) for Coconut Grove new development."},
                 {"service_interest": "Met", "location": "Met", "budget": "Borderline ($1,750,000)", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "route_to_human_review", "Borderline budget ($1.75M) near $2M threshold.", 1280),
                ("mercer_realty", "@tampa.buyer", "@tampa.buyer", "closed_not_a_fit", "Not a fit",
                 {"service_interest": "2-bedroom condo", "location": "Tampa, FL", "budget_usd": 550000, "timeline_months": 2, "consultation_fee_accepted": True, "decision_maker": True, "client_goals_summary": "Outside South Florida luxury coverage and below $2M minimum."},
                 {"service_interest": "Met", "location": "Not met (Tampa, FL)", "budget": "Not met ($550,000 < $2,000,000)", "timeline": "Met", "consultation_fee": "Met", "decision_maker": "Met"},
                 "polite_decline", "Outside coverage area and below $2M minimum.", 940),
            ]

            for preset_id, handle, name, stage, status, ext, crit, action, reason, lat in demo_leads:
                lead = LeadModel(
                    preset_id=preset_id,
                    full_name=f"{name} ({handle})" if not name.startswith("@") else handle,
                    pipeline_stage=stage,
                    qualification_status=status,
                    extracted_data=ext,
                    missing_fields=[],
                    criteria_results=crit,
                    next_best_action=action,
                    reasoning=reason,
                )
                db.add(lead)
                db.flush()
                db.add(MessageModel(
                    lead_id=lead.id,
                    sender="user",
                    content=f"Hi, I'm interested in {ext['service_interest']} in {ext['location']}.",
                ))
                db.add(MessageModel(
                    lead_id=lead.id,
                    sender="assistant",
                    content=ext["client_goals_summary"],
                    extracted_snapshot=ext,
                    latency_ms=lat,
                ))

        if db.query(InvitationCodeModel).count() == 0:
            default_invites = [
                ("aurelia_clinic", "AURELIA-VIP", "Claire Vance"),
                ("vanguard_law", "VANGUARD-VIP", "David Kensington"),
                ("sterling_wealth", "STERLING-VIP", "Richard Beaumont"),
                ("mercer_realty", "MERCER-VIP", "Victoria Montgomery"),
            ]
            for preset_id, code, referrer in default_invites:
                db.add(InvitationCodeModel(
                    preset_id=preset_id,
                    code=code,
                    referrer_name=referrer,
                ))

        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield


app = FastAPI(
    title="Private Concierge Engine API",
    description="High-Ticket Client Acquisition & Operations Demo",
    version="2.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

conversation_engine = ConversationEngine()


class ChatRequest(BaseModel):
    lead_id: str | None = None
    preset_id: str = "aurelia_clinic"
    message: str = Field(min_length=1, max_length=2000)
    idempotency_key: str | None = None
    full_name: str | None = None


class StageUpdateRequest(BaseModel):
    pipeline_stage: str


class ConsultationCreateRequest(BaseModel):
    preferred_slot: str


class InviteCreateRequest(BaseModel):
    preset_id: str
    referrer_name: str = Field(min_length=2, max_length=120)


VALID_STAGES = {
    "consultation_pending": "Qualified",
    "in_qualification": "Needs more information",
    "human_review": "Human review",
    "closed_not_a_fit": "Not a fit",
}

INVITE_PREFIX = {
    "aurelia_clinic": "AURELIA",
    "vanguard_law": "VANGUARD",
    "sterling_wealth": "STERLING",
    "mercer_realty": "MERCER",
}


def map_status_to_stage(status: str) -> str:
    mapping = {
        "Qualified": "consultation_pending",
        "Needs more information": "in_qualification",
        "Human review": "human_review",
        "Not a fit": "closed_not_a_fit",
    }
    return mapping.get(status, "in_qualification")


def map_stage_to_status(stage: str) -> str:
    return VALID_STAGES.get(stage, "Needs more information")


@app.get("/")
def serve_frontend():
    index_path = STATIC_DIR / "index.html"
    if not index_path.exists():
        return {"message": "Private Concierge Engine API is running."}
    return FileResponse(str(index_path))


@app.api_route("/health", methods=["GET", "HEAD"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/v1/presets")
def list_presets() -> list[dict]:
    return [p.model_dump() for p in PRESETS.values()]


@app.get("/api/v1/invites")
def list_invites(preset_id: str | None = None, db: Session = Depends(get_db)) -> list[dict]:
    query = db.query(InvitationCodeModel).order_by(InvitationCodeModel.created_at.desc())
    if preset_id:
        query = query.filter(InvitationCodeModel.preset_id == preset_id)
    invites = query.all()
    return [
        {
            "id": inv.id,
            "code": inv.code,
            "preset_id": inv.preset_id,
            "referrer_name": inv.referrer_name,
            "uses_count": inv.uses_count,
            "active": inv.active,
        }
        for inv in invites
    ]


@app.post("/api/v1/invites")
def create_invite(payload: InviteCreateRequest, db: Session = Depends(get_db)) -> dict:
    prefix = INVITE_PREFIX.get(payload.preset_id, "VIP")
    alphabet = string.ascii_uppercase + string.digits
    code = f"{prefix}-{''.join(secrets.choice(alphabet) for _ in range(4))}"
    invite = InvitationCodeModel(
        code=code,
        preset_id=payload.preset_id,
        referrer_name=payload.referrer_name.strip(),
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)
    return {
        "id": invite.id,
        "code": invite.code,
        "preset_id": invite.preset_id,
        "referrer_name": invite.referrer_name,
        "uses_count": invite.uses_count,
        "active": invite.active,
    }


@app.get("/api/v1/invites/validate/{code}")
def validate_invite(
    code: str, preset_id: str | None = None, db: Session = Depends(get_db)
) -> dict:
    clean = code.strip().upper()
    query = db.query(InvitationCodeModel).filter(
        InvitationCodeModel.code == clean,
        InvitationCodeModel.active.is_(True),
    )
    if preset_id:
        query = query.filter(InvitationCodeModel.preset_id == preset_id)
    invite = query.first()
    if not invite:
        raise HTTPException(status_code=404, detail="Invalid or inactive invitation code")
    invite.uses_count += 1
    db.commit()
    return {
        "valid": True,
        "code": invite.code,
        "referrer_name": invite.referrer_name,
        "uses_count": invite.uses_count,
    }


@app.post("/api/v1/chat/message")
def send_message(payload: ChatRequest, db: Session = Depends(get_db)) -> dict:
    if payload.idempotency_key:
        existing_msg = (
            db.query(MessageModel)
            .filter(MessageModel.idempotency_key == payload.idempotency_key)
            .first()
        )
        if existing_msg:
            return {"lead_id": existing_msg.lead_id, "duplicate_ignored": True}

    if payload.lead_id:
        lead = db.query(LeadModel).filter(LeadModel.id == payload.lead_id).first()
        if not lead:
            raise HTTPException(status_code=404, detail="Lead not found")
        preset = get_preset(lead.preset_id)
    else:
        preset = get_preset(payload.preset_id)
        lead = LeadModel(
            preset_id=preset.id,
            full_name=payload.full_name or "@ig_demo_user",
        )
        db.add(lead)
        db.commit()
        db.refresh(lead)

    user_msg = MessageModel(
        lead_id=lead.id,
        sender="user",
        content=payload.message.strip(),
        idempotency_key=payload.idempotency_key,
    )
    db.add(user_msg)
    db.commit()

    history = [
        {"role": m.sender, "content": m.content}
        for m in lead.messages
        if m.sender in ("user", "assistant")
    ]
    current_state = (
        LeadExtraction.model_validate(lead.extracted_data)
        if lead.extracted_data
        else LeadExtraction()
    )

    start = time.perf_counter()
    try:
        reply, updated_state, qualification = conversation_engine.process_turn(
            history, current_state, preset
        )
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"AI service temporarily unavailable; message saved. ({exc})",
        ) from exc
    latency_ms = int((time.perf_counter() - start) * 1000)

    assistant_msg = MessageModel(
        lead_id=lead.id,
        sender="assistant",
        content=reply,
        extracted_snapshot=updated_state.model_dump(),
        latency_ms=latency_ms,
    )
    db.add(assistant_msg)

    lead.extracted_data = updated_state.model_dump()
    lead.missing_fields = updated_state.missing_fields
    lead.qualification_status = qualification.status
    lead.criteria_results = qualification.criteria_results
    lead.next_best_action = qualification.next_best_action
    lead.reasoning = qualification.reasoning
    lead.pipeline_stage = map_status_to_stage(qualification.status)

    db.commit()
    db.refresh(lead)

    return {
        "lead_id": lead.id,
        "preset_id": preset.id,
        "brand_name": preset.brand_name,
        "reply": reply,
        "pipeline_stage": lead.pipeline_stage,
        "qualification_status": lead.qualification_status,
        "next_best_action": lead.next_best_action,
        "criteria_results": lead.criteria_results,
        "extracted_data": lead.extracted_data,
        "latency_ms": latency_ms,
    }


@app.get("/api/v1/leads")
def list_leads(
    stage: str | None = None,
    preset_id: str | None = None,
    db: Session = Depends(get_db),
) -> list[dict]:
    query = db.query(LeadModel).order_by(LeadModel.updated_at.desc())
    if preset_id:
        query = query.filter(LeadModel.preset_id == preset_id)
    if stage:
        query = query.filter(LeadModel.pipeline_stage == stage)
    leads = query.all()
    return [
        {
            "id": l.id,
            "preset_id": l.preset_id,
            "brand_name": get_preset(l.preset_id).brand_name,
            "full_name": l.full_name,
            "channel_source": l.channel_source,
            "pipeline_stage": l.pipeline_stage,
            "qualification_status": l.qualification_status,
            "booked_slot": l.consultations[-1].preferred_slot if l.consultations else None,
            "extracted_data": l.extracted_data,
            "missing_fields": l.missing_fields,
            "criteria_results": l.criteria_results,
            "next_best_action": l.next_best_action,
            "reasoning": l.reasoning,
            "created_at": l.created_at,
            "updated_at": l.updated_at,
        }
        for l in leads
    ]


@app.get("/api/v1/leads/{lead_id}")
def get_lead_detail(lead_id: str, db: Session = Depends(get_db)) -> dict:
    lead = db.query(LeadModel).filter(LeadModel.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    preset = get_preset(lead.preset_id)
    return {
        "id": lead.id,
        "preset_id": lead.preset_id,
        "preset": preset.model_dump(),
        "full_name": lead.full_name,
        "channel_source": lead.channel_source,
        "pipeline_stage": lead.pipeline_stage,
        "qualification_status": lead.qualification_status,
        "extracted_data": lead.extracted_data,
        "missing_fields": lead.missing_fields,
        "criteria_results": lead.criteria_results,
        "next_best_action": lead.next_best_action,
        "reasoning": lead.reasoning,
        "messages": [
            {
                "id": m.id,
                "sender": m.sender,
                "content": m.content,
                "extracted_snapshot": m.extracted_snapshot,
                "latency_ms": m.latency_ms,
                "created_at": m.created_at,
            }
            for m in lead.messages
        ],
        "consultations": [
            {"id": c.id, "preferred_slot": c.preferred_slot, "status": c.status}
            for c in lead.consultations
        ],
    }


@app.patch("/api/v1/leads/{lead_id}/stage")
def update_lead_stage(
    lead_id: str, payload: StageUpdateRequest, db: Session = Depends(get_db)
) -> dict:
    if payload.pipeline_stage not in VALID_STAGES:
        raise HTTPException(status_code=400, detail="Invalid pipeline_stage")
    lead = db.query(LeadModel).filter(LeadModel.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    lead.pipeline_stage = payload.pipeline_stage
    lead.qualification_status = map_stage_to_status(payload.pipeline_stage)
    db.commit()
    return {
        "id": lead.id,
        "pipeline_stage": lead.pipeline_stage,
        "qualification_status": lead.qualification_status,
    }


@app.post("/api/v1/leads/{lead_id}/consultation")
def book_consultation(
    lead_id: str, payload: ConsultationCreateRequest, db: Session = Depends(get_db)
) -> dict:
    lead = db.query(LeadModel).filter(LeadModel.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    booking = ConsultationRequestModel(lead_id=lead.id, preferred_slot=payload.preferred_slot)
    db.add(booking)
    lead.pipeline_stage = "consultation_pending"
    lead.qualification_status = "Qualified"
    db.commit()
    return {"lead_id": lead.id, "preferred_slot": booking.preferred_slot, "status": booking.status}


@app.get("/api/v1/analytics")
def get_analytics(preset_id: str | None = None, db: Session = Depends(get_db)) -> dict:
    query = db.query(LeadModel)
    if preset_id:
        query = query.filter(LeadModel.preset_id == preset_id)
    leads = query.all()

    lead_ids = [l.id for l in leads]
    latencies = []
    if lead_ids:
        latencies = [
            m.latency_ms
            for m in db.query(MessageModel)
            .filter(MessageModel.lead_id.in_(lead_ids), MessageModel.latency_ms.isnot(None))
            .all()
        ]

    stage_counts: dict[str, int] = {}
    qualified_pipeline_value = 0
    for l in leads:
        stage_counts[l.pipeline_stage] = stage_counts.get(l.pipeline_stage, 0) + 1
        if l.qualification_status == "Qualified":
            qualified_pipeline_value += (l.extracted_data or {}).get("budget_usd") or 0

    total = len(leads)
    qualified = sum(1 for l in leads if l.qualification_status == "Qualified")
    return {
        "simulated_data_notice": "Demo Environment · Simulated Data",
        "total_leads": total,
        "qualified_leads": qualified,
        "qualified_pipeline_value_usd": qualified_pipeline_value,
        "qualification_rate_pct": round((qualified / total) * 100, 1) if total else 0.0,
        "avg_response_latency_ms": round(sum(latencies) / len(latencies)) if latencies else 0,
        "stage_breakdown": stage_counts,
    }