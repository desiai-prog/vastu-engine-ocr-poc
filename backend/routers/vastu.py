from __future__ import annotations
import json
import os

import anthropic
from fastapi import APIRouter, HTTPException

from schemas import VastuEvalRequest, VastuEvalResponse, VastuEvalRow
from vastu_prompt import build_prompt

router = APIRouter()


@router.post("/vastu/evaluate", response_model=VastuEvalResponse)
async def evaluate_vastu(req: VastuEvalRequest) -> VastuEvalResponse:
    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY is not set in .env")

    rooms = [{"label": r.label, "zone": r.zone} for r in req.rooms]
    prompt = build_prompt(rooms)

    client = anthropic.Anthropic(api_key=api_key)
    message = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=2048,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = message.content[0].text.strip()
    # Strip markdown code fences if Claude added them despite instructions
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=502, detail=f"Claude returned invalid JSON: {e}\n\nRaw: {raw[:400]}")

    rows = [VastuEvalRow(**item) for item in data]

    # Overall score: rank 1 = 100 pts, rank 8 = 0 pts, linear
    overall_score = round(
        sum((8 - row.rank) / 7 * 100 for row in rows) / len(rows), 1
    ) if rows else 0.0

    return VastuEvalResponse(rows=rows, overall_score=overall_score)
