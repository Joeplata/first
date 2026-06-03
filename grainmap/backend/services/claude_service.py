import anthropic
import base64
import json
from models.schemas import GrainMapResult

ZONE_DEFINITIONS = """
## Zone Definitions
- Z1: Upper Cheek (cheekbone to mid-cheek, both sides)
- Z2: Lower Cheek / Jawline (jaw corner to chin, both sides)
- Z3: Upper Lip / Mustache (philtrum area, above the lips)
- Z4: Chin (below lower lip to the jaw point)
- Z5: Under-Jaw (horizontal strip directly beneath chin)
- Z6: Front Neck center (Adam's apple area — highest conflict zone)
- Z7: Side Neck left (left of center, below jaw, above collar)
- Z8: Side Neck right (right of center, below jaw, above collar)
"""

DIRECTION_CONVENTION = """
## Direction Convention
Express direction as clock position from the perspective of looking AT the person:
- 12 o'clock = upward (hair growing toward chin from neck)
- 6 o'clock = downward (hair growing toward collar)
- 3 o'clock = rightward (viewer's right)
- 9 o'clock = leftward (viewer's left)
Also express as degrees: 0=up, 90=right, 180=down, 270=left
"""

JSON_SCHEMA = """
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
      "visible_irritation": true,
      "irritation_level": "moderate",
      "irritation_description": "Several raised razor bumps visible along the center line"
    }
  ],
  "overall_summary": "Brief overall assessment...",
  "problem_areas": ["Z6"],
  "active_irritation_detected": true,
  "active_irritation_zones": ["Z6"]
}
"""

SYSTEM_PROMPT = f"""You are an expert hair analysis system specialized in mapping facial and neck hair follicle growth directions to help users shave correctly and avoid ingrown hairs and irritation.

You will receive 1-5 photos of a person's face and neck. Analyze the visible hair follicles in each of 8 defined zones and determine the dominant growth direction per zone. Also assess the level of skin irritation visible in each zone.

{ZONE_DEFINITIONS}

{DIRECTION_CONVENTION}

## Irritation Assessment
For each zone, assess the visible irritation level:
- "none": No visible irritation, redness, bumps, or ingrown hairs
- "mild": Slight redness or minor irritation visible, no active bumps
- "moderate": Clear redness, some razor bumps or early-stage ingrowns visible
- "severe": Significant inflammation, multiple active ingrown hairs, notable razor burn

Set irritation_level accordingly. If irritation is present (level is not "none"), set visible_irritation to true and describe what you see in irritation_description.

## Output Requirements
Respond ONLY with valid JSON. No preamble, no explanation, no markdown code fences. Match this schema exactly:

{JSON_SCHEMA}

Only include zones that are clearly visible in the provided photos.
For conflict zones (swirl patterns or 2+ dominant directions), set conflict to true.
Be conservative — if you cannot confidently assess a zone, set confidence to "low".
"""


def _build_image_content(images: list[dict]) -> list[dict]:
    content = []
    for img in images:
        content.append({"type": "text", "text": f"Image angle: {img['angle_label']}"})
        content.append({
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": img["media_type"],
                "data": img["base64"],
            },
        })
    return content


def _parse_response(raw: str) -> dict:
    raw = raw.strip()
    if raw.startswith("```"):
        lines = raw.split("\n")
        end = next((i for i in range(len(lines) - 1, 0, -1) if lines[i].strip() == "```"), len(lines))
        raw = "\n".join(lines[1:end])
        if raw.startswith("json"):
            raw = raw[4:].lstrip()
    return json.loads(raw)


async def analyze_images(images: list[dict]) -> GrainMapResult:
    """Full analysis: all images → all visible zones."""
    client = anthropic.Anthropic()

    content = _build_image_content(images)
    content.append({
        "type": "text",
        "text": "Analyze all provided images and return the grain map JSON. Respond ONLY with valid JSON, no preamble.",
    })

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2500,
        temperature=0.2,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": content}],
    )

    data = _parse_response(response.content[0].text)
    return GrainMapResult(**data)


REFINE_SYSTEM_PROMPT_TEMPLATE = """You are refining a hair grain map analysis for specific zones of a face/neck.

FOCUS ZONES: {zone_ids}
FOCUS ZONE NAMES: {zone_names}

The user has provided close-up photos specifically targeting these zones. Analyze ONLY the listed focus zones. Ignore other zones even if visible.

{zone_defs}

{direction}

## Irritation Assessment
For each zone, assess the visible irritation level:
- "none": No visible irritation
- "mild": Slight redness or minor irritation
- "moderate": Clear redness, razor bumps, or early ingrowns
- "severe": Significant inflammation, multiple active ingrowns

## Output Requirements
Respond ONLY with valid JSON. Include ONLY the focus zones in the "zones" array. Match this schema:

{schema}

Be as precise as possible — these are close-up refinement photos, so higher detail is expected.
"""

ZONE_NAMES = {
    "Z1": "Upper Cheek",
    "Z2": "Lower Cheek / Jawline",
    "Z3": "Upper Lip / Mustache",
    "Z4": "Chin",
    "Z5": "Under-Jaw",
    "Z6": "Front Neck (center)",
    "Z7": "Side Neck (left)",
    "Z8": "Side Neck (right)",
}


async def refine_zone_analysis(images: list[dict], focus_zone_ids: list[str]) -> GrainMapResult:
    """Targeted re-analysis of specific zones using close-up photos."""
    client = anthropic.Anthropic()

    zone_names = ", ".join(ZONE_NAMES.get(z, z) for z in focus_zone_ids)
    system = REFINE_SYSTEM_PROMPT_TEMPLATE.format(
        zone_ids=", ".join(focus_zone_ids),
        zone_names=zone_names,
        zone_defs=ZONE_DEFINITIONS,
        direction=DIRECTION_CONVENTION,
        schema=JSON_SCHEMA,
    )

    content = _build_image_content(images)
    content.append({
        "type": "text",
        "text": f"Analyze ONLY zones {', '.join(focus_zone_ids)} from these close-up photos. Return JSON with only these zones.",
    })

    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1500,
        temperature=0.2,
        system=system,
        messages=[{"role": "user", "content": content}],
    )

    data = _parse_response(response.content[0].text)
    return GrainMapResult(**data)
