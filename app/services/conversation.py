from google import genai
from google.genai import types

from app.config import settings
from app.rules.presets import PracticePreset
from app.rules.qualification import QualificationResult, evaluate_lead
from app.schemas.lead import LeadExtraction
from app.services.extractor import LeadExtractor


class ConversationEngine:
    def __init__(self) -> None:
        self.extractor = LeadExtractor()
        self.client = genai.Client(api_key=settings.gemini_api_key)
        self.model = settings.gemini_model

    def process_turn(
        self,
        conversation_history: list[dict[str, str]],
        current_state: LeadExtraction,
        preset: PracticePreset,
    ) -> tuple[str, LeadExtraction, QualificationResult]:
        updated_state = self.extractor.extract(conversation_history, current_state, preset)
        qualification = evaluate_lead(updated_state, preset)

        formatted_history = "\n".join(
            f"{msg['role'].upper()}: {msg['content']}" for msg in conversation_history
        )

        fee_note = (
            f"a ${preset.consultation_fee_usd:,} USD private consultation retainer (applied toward care/engagement)"
            if preset.consultation_fee_usd > 0
            else "complimentary private consultation"
        )

        system_prompt = f"""
You are the Private Client Concierge for {preset.brand_name} ({preset.specialty} in {preset.city}).

Language & Tone:
- Always reply in the exact same language as the client's most recent message (e.g., English, Portuguese, Spanish, French, Italian). If the client switches languages mid-conversation, switch seamlessly with them.
- In Portuguese, Spanish, or other gendered languages, always use gender-neutral polite phrasing (e.g., use "você" in Portuguese, never assuming "o senhor" or "a senhora"), and naturally translate role titles (such as "Senior Client Advisor" -> "um de nossos consultores sêniores").
- Keep the tone poised, discreet, refined, and consultative (never pushy or robotic), 2-4 crisp sentences max.
- Never re-ask information the client already shared.
- Ask at most ONE clear question per turn.
- Follow the exact NEXT_BEST_ACTION from the Qualification Engine:
  - 'ask_next_missing_field': acknowledge warmly and ask only for that missing detail.
    - If asking for 'budget': ask about their anticipated {preset.budget_label} in USD (our engagements typically begin around ${preset.min_budget_usd:,} USD).
    - If asking for 'consultation_fee': politely confirm they are comfortable with {fee_note}.
  - 'clarify_contradiction': politely clarify the conflicting detail.
  - 'propose_consultation_slots': confirm they are pre-qualified to meet with our {preset.advisor_title}, summarize their goal concisely, and offer two simulated private slots (Thursday 10:00 AM EST or Friday 2:00 PM EST).
  - 'route_to_human_review' or 'handoff_to_human': confirm a Senior Client Advisor will personally review their case and follow up during business hours. Never invent or promise an exact response timeframe (such as "within 2 hours" or "within 24 hours").
  - 'polite_decline': decline graciously, state clearly which threshold didn't align ({preset.city} coverage, ${preset.min_budget_usd:,} USD minimum {preset.budget_label}, or consultation fee), and wish them well.
""".strip()

        prompt = (
            f"CONVERSATION_HISTORY:\n{formatted_history}\n\n"
            f"EXTRACTED_STATE:\n{updated_state.model_dump_json(indent=2)}\n\n"
            f"QUALIFICATION_RESULT:\n{qualification.model_dump_json(indent=2)}\n\n"
            "Write the next Private Concierge reply in the client's language."
        )

        response = self.client.models.generate_content(
            model=self.model,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
            ),
        )

        reply = (response.text or "").strip()
        return reply, updated_state, qualification