"""LLM inference service for Ngobrol Yo with US/UK dialect & grammar feedback."""

import json
from typing import Optional, Tuple
import httpx

from app.config import get_settings

settings = get_settings()

DIALECT_INSTRUCTIONS = {
    "US": (
        "Use natural American English (US) spelling, vocabulary, and idioms "
        "(e.g., 'color', 'favorite', 'elevator', 'truck', 'apartment', 'grab a coffee')."
    ),
    "UK": (
        "Use natural British English (UK) spelling, vocabulary, and idioms "
        "(e.g., 'colour', 'favourite', 'lift', 'lorry', 'flat', 'fancy a cuppa')."
    ),
}


def build_system_prompt(
    persona_prompt: str,
    dialect: str,
    topic_title: str,
) -> str:
    """Construct system prompt tailored to persona, dialect, and topic."""
    dialect_guide = DIALECT_INSTRUCTIONS.get(dialect, DIALECT_INSTRUCTIONS["US"])
    return (
        f"{persona_prompt}\n"
        f"Dialect requirement: {dialect_guide}\n"
        f"Conversation topic: {topic_title}\n\n"
        "Respond naturally to the user's message in 2-4 sentences to keep the conversation flowing. "
        "Also analyze the user's message for any grammar, phrasing, or vocabulary mistakes. "
        "Return ONLY valid JSON with two keys:\n"
        '  "reply": "<your conversational response>",\n'
        '  "grammar_feedback": "<brief, encouraging 1-2 sentence tip if there is an error, or null if the user\'s English is natural>"'
    )


async def generate_chat_reply(
    persona_prompt: str,
    dialect: str,
    topic_title: str,
    user_message: str,
) -> Tuple[str, Optional[str]]:
    """Call Gemini API for conversational reply + grammar feedback, with safe fallback."""
    if not settings.GEMINI_API_KEY:
        # Deterministic fallback when GEMINI_API_KEY is not configured
        if dialect == "UK":
            reply = (
                f"Cheers for sharing that about {topic_title}! "
                "That sounds brilliant—could you tell me a bit more about what you think?"
            )
        else:
            reply = (
                f"Thanks for sharing that about {topic_title}! "
                "That sounds awesome—can you tell me a little more about it?"
            )
        return reply, None

    system_prompt = build_system_prompt(persona_prompt, dialect, topic_title)
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.LLM_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )
    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_message}]}],
        "generationConfig": {
            "temperature": 0.7,
            "responseMimeType": "application/json",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(url, json=payload)
            resp.raise_for_status()
            data = resp.json()
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            parsed = json.loads(text)
            reply = str(parsed.get("reply") or "").strip()
            feedback = parsed.get("grammar_feedback")
            if feedback is not None:
                feedback = str(feedback).strip() or None
            if reply:
                return reply, feedback
    except Exception:
        pass

    fallback_reply = (
        "That's a great point! Could you elaborate a bit more on that?"
        if dialect == "US"
        else "That's a lovely point! Could you tell me a bit more about that?"
    )
    return fallback_reply, None
