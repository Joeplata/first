from pydantic import BaseModel
from typing import Optional


class ZoneAnalysis(BaseModel):
    zone_id: str
    zone_name: str
    dominant_direction: str
    direction_degrees: int
    confidence: str  # "high" | "medium" | "low"
    conflict: bool
    conflict_description: Optional[str] = None
    shave_instruction: str
    visible_irritation: bool
    irritation_level: str = "none"  # "none" | "mild" | "moderate" | "severe"
    irritation_description: Optional[str] = None


class GrainMapResult(BaseModel):
    zones: list[ZoneAnalysis]
    overall_summary: str
    problem_areas: list[str]
    active_irritation_detected: bool
    active_irritation_zones: list[str]


class AnalyzeResponse(BaseModel):
    success: bool
    result: Optional[GrainMapResult] = None
    error: Optional[str] = None
