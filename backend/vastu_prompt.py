"""
Vastu evaluation prompt builder.

VASTU_RULES: ranks 1 (best) – 8 (worst) for each room type across 8 directions.
Edit this file to tweak the prompt or rules before running.
"""

from __future__ import annotations

# Direction order for the rules table
_DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

# Full Vastu rules: room_type -> {direction: rank}
VASTU_RULES: dict[str, dict[str, int]] = {
    "Living Room / Drawing Room": dict(zip(_DIRS, [3, 1, 2, 6, 7, 8, 4, 5])),
    "Kitchen":                    dict(zip(_DIRS, [8, 7, 6, 1, 2, 3, 5, 4])),
    "Master Bedroom":             dict(zip(_DIRS, [7, 8, 6, 5, 4, 1, 3, 2])),
    "Children's Bedroom":         dict(zip(_DIRS, [4, 5, 3, 6, 7, 2, 1, 8])),
    "Guest Bedroom":              dict(zip(_DIRS, [6, 5, 7, 8, 4, 3, 2, 1])),
    "Study Room / Office":        dict(zip(_DIRS, [2, 1, 3, 6, 8, 7, 4, 5])),
    "Pooja Room / Meditation":    dict(zip(_DIRS, [3, 1, 2, 8, 7, 6, 4, 5])),
    "Dining Room":                dict(zip(_DIRS, [4, 2, 3, 5, 6, 7, 8, 1])),
    "Bathroom / Toilet":          dict(zip(_DIRS, [7, 8, 6, 1, 2, 3, 5, 4])),
    "Store Room / Pantry":        dict(zip(_DIRS, [6, 5, 4, 3, 2, 1, 7, 8])),
    "Balcony / Open Terrace":     dict(zip(_DIRS, [2, 1, 3, 6, 7, 8, 4, 5])),
    "Staircase":                  dict(zip(_DIRS, [8, 7, 6, 5, 4, 1, 2, 3])),
    "Underground Water Tank":     dict(zip(_DIRS, [3, 1, 2, 8, 7, 6, 5, 4])),
    "Overhead Water Tank":        dict(zip(_DIRS, [6, 5, 4, 3, 2, 1, 7, 8])),
    "Garage / Car Parking":       dict(zip(_DIRS, [4, 2, 3, 5, 6, 7, 8, 1])),
    "Septic Tank":                dict(zip(_DIRS, [7, 8, 6, 1, 2, 3, 5, 4])),
    "Main Entrance Door":         dict(zip(_DIRS, [2, 1, 3, 6, 7, 8, 4, 5])),
    "Garden / Lawn / Courtyard":  dict(zip(_DIRS, [3, 1, 2, 6, 7, 8, 4, 5])),
}

_DIR_FULL: dict[str, str] = {
    "N": "North", "NE": "North-East", "E": "East", "SE": "South-East",
    "S": "South", "SW": "South-West", "W": "West", "NW": "North-West",
}


def _rules_table_text() -> str:
    header = "Space | " + " | ".join(_DIRS)
    sep    = "----- | " + " | ".join(["---"] * 8)
    rows   = [f"{name} | " + " | ".join(str(ranks[d]) for d in _DIRS)
              for name, ranks in VASTU_RULES.items()]
    return "\n".join([header, sep] + rows)


def build_prompt(rooms: list[dict]) -> str:
    """
    rooms: list of {label: str, zone: str}
      zone is the full direction name, e.g. "North-East"
    Returns a prompt string for the Claude API.
    """
    room_lines = "\n".join(
        f"  {i+1}. {r['label']} — currently in {r['zone']}"
        for i, r in enumerate(rooms)
    )

    return f"""You are a Vastu Shastra expert. Given a list of rooms detected in a floor plan and their current cardinal directions, evaluate each room against the Vastu rules table below.

## Vastu Rules (rank 1 = best, 8 = worst)

{_rules_table_text()}

## Rooms detected in this floor plan

{room_lines}

## Your task

For each room:
1. Match it to the closest entry in the rules table (use your judgement for synonyms, e.g. "Bedroom" → "Master Bedroom" or "Children's Bedroom" depending on context; "Pooja Room" → "Pooja Room / Meditation"; "Toilet" → "Bathroom / Toilet"; etc.).
2. Look up the rank for the room's current direction.
3. Find the direction with rank 1 (the ideal direction).
4. Write a short, actionable Vastu correction instruction (1–2 sentences).

Return ONLY a valid JSON array — no markdown, no explanation, no code fences. Each element must have exactly these keys:
- "space_name": the label from the floor plan (exactly as given)
- "ideal_direction": full direction name for rank 1 (e.g. "North-East")
- "direction_in_drawing": the room's current direction as given (e.g. "South-West")
- "rank": integer rank for the current direction (1–8)
- "recommended": same as ideal_direction
- "vastu_correction_instructions": brief actionable advice

Example output format:
[
  {{
    "space_name": "Kitchen",
    "ideal_direction": "South-East",
    "direction_in_drawing": "North",
    "rank": 8,
    "recommended": "South-East",
    "vastu_correction_instructions": "Move the kitchen to the South-East zone. The fire element (Agni) is governed by the South-East, making it the most auspicious corner for cooking."
  }}
]
"""
