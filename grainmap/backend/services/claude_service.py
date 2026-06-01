import anthropic
import base64
import json
from models.schemas import GrainMapResult

SYSTEM_PROMPT = """You are an expert hair analysis system specialized in mapping facial and neck hair follicle growth directions to help users shave correctly and avoid ingrown hairs and irritation.

You will receive 1-5 photos of a person's face and neck. Your job is to analyze the visible hair follicles in each of 8 defined zones and determine the dominant growth direction for each zone.

## Zone Definitions
- Z1: Upper Cheek (cheekbone to mid-cheek, both sides)
- Z2: Lower Cheek / Jawline (jaw corner to chin, both sides)
- Z3: Upper Lip / Mustache (philtrum area)
- Z4: Chin (below lower lip to jaw point)
- Z5: Under-Jaw (horizontal strip directly beneath chin)
- Z6: Front Neck center (Adam's apple area — highest conflict zone)
- Z7: Side Neck left (left of center, below jaw)
- Z8: Side Neck right (right of center, below jaw)

## Direction Convention
Express direction as clock position from the perspective of looking AT the person:
- 12 o'clock = upward (hair growing toward chin from neck)
- 6 o'clock = downward (hair growing toward collar)
- 3 o'clock = rightward (from the viewer's perspective)
- 9 o'clock = leftward (from the viewer's perspective)
Also express as degrees: 0=up, 90=right, 180=down, 270=left

## Output Requirements
Respond ONLY with valid JSON. No preamble, no explanation, no markdown code fences. The JSON must match this schema exactly:

{
  "zones": [
    {
      "zone_id": "Z6",
      "zone_name": "Front Neck (center)",
      "dominant_direction": "6 o'clock",
      "direction_degrees": 180,
      "confidence": "low",
      "conflict": true,
      "conflict_description": "Swirling pattern — hairs grow in multiple directions",
      "shave_instruction": "Short downward strokes only. Do not use long passes.",
      "visible_irritation": false
    }
  ],
  "overall_summary": "Brief overall assessment...",
  "problem_areas": ["Z6"],
  "active_irritation_detected": false,
  "active_irritation_zones": []
}

Only include zones that are clearly visible in the provided photos. If a zone is not visible, omit it.
If you can see active razor bumps or ingrown hairs, set visible_irritation to true for that zone and include it in active_irritation_zones.
For conflict zones (swirl patterns or 2+ dominant directions), set conflict to true and describe the pattern in conflict_description.
Be conservative — if you are not confident about a zone's direction, set confidence to "low" rather than guessing.
"""


async def analyze_images(images: list[dict]) -> GrainMapResult:
    """
    images: list of {"base64": str, "media_type": str, "angle_label": str}
    """
    client = anthropic.Anthropic()

    content = []

    for img in images:
        content.append({
            "type": "text",
            "text": f"Image angle: {img['angle_label']}"
        })
        content.append({
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": img["media_type"],
                "data": img["base64"]
            }
        })

    content.append({
        "type": "text",
        "text": "Analyze all provided images and return the grain map JSON as specified. Remember: respond ONLY with valid JSON, no preamble or explanation."
    })

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2000,
        temperature=0.2,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": content}]
    )

    raw = response.content[0].text.strip()

    # Defensive strip of markdown fences if the model wraps in them
    if raw.startswith("```"):
        lines = raw.split("\n")
        # Remove first line (```json or ```) and last line (```)
        raw = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])

    data = json.loads(raw)
    return GrainMapResult(**data)
