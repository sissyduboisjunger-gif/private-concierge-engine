import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, JSON, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


class LeadModel(Base):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    preset_id: Mapped[str] = mapped_column(String(40), default="aurelia_clinic")
    full_name: Mapped[str | None] = mapped_column(String(180), nullable=True)
    channel_source: Mapped[str] = mapped_column(String(50), default="instagram_simulated")
    pipeline_stage: Mapped[str] = mapped_column(String(40), default="new_inquiry")
    qualification_status: Mapped[str] = mapped_column(String(40), default="Needs more information")
    extracted_data: Mapped[dict] = mapped_column(JSON, default=dict)
    missing_fields: Mapped[list] = mapped_column(JSON, default=list)
    criteria_results: Mapped[dict] = mapped_column(JSON, default=dict)
    next_best_action: Mapped[str | None] = mapped_column(String(120), nullable=True)
    reasoning: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    messages: Mapped[list["MessageModel"]] = relationship(
        back_populates="lead", cascade="all, delete-orphan", order_by="MessageModel.created_at"
    )
    consultations: Mapped[list["ConsultationRequestModel"]] = relationship(
        back_populates="lead", cascade="all, delete-orphan"
    )


class MessageModel(Base):
    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id"), index=True)
    sender: Mapped[str] = mapped_column(String(20))
    content: Mapped[str] = mapped_column(Text)
    idempotency_key: Mapped[str | None] = mapped_column(String(100), unique=True, nullable=True)
    extracted_snapshot: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    latency_ms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    lead: Mapped["LeadModel"] = relationship(back_populates="messages")


class ConsultationRequestModel(Base):
    __tablename__ = "consultation_requests"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id"), index=True)
    preferred_slot: Mapped[str] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(40), default="confirmed_demo")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    lead: Mapped["LeadModel"] = relationship(back_populates="consultations")


class InvitationCodeModel(Base):
    __tablename__ = "invitation_codes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    code: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    preset_id: Mapped[str] = mapped_column(String(40), index=True)
    referrer_name: Mapped[str] = mapped_column(String(120))
    uses_count: Mapped[int] = mapped_column(Integer, default=0)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)