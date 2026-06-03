import base64
import io
from typing import List

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from models.schemas import AnalyzeResponse
from services.claude_service import analyze_images, refine_zone_analysis

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/heic", "image/webp"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10MB


def _normalize_content_type(content_type: str, filename: str) -> str:
    ct = (content_type or "").lower()
    if not ct or ct == "application/octet-stream":
        name = (filename or "").lower()
        if name.endswith((".heic", ".heif")):
            return "image/heic"
        if name.endswith((".jpg", ".jpeg")):
            return "image/jpeg"
        if name.endswith(".png"):
            return "image/png"
        if name.endswith(".webp"):
            return "image/webp"
    return ct


def _to_jpeg_bytes(content: bytes) -> bytes:
    buf = io.BytesIO(content)
    img = Image.open(buf)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    out = io.BytesIO()
    img.save(out, format="JPEG", quality=90)
    return out.getvalue()


async def _process_uploads(
    files: List[UploadFile], angle_labels: List[str]
) -> list[dict]:
    if not (1 <= len(files) <= 5):
        raise HTTPException(400, "Please upload between 1 and 5 photos.")
    if len(files) != len(angle_labels):
        raise HTTPException(400, "Each file needs a corresponding angle label.")

    images = []
    for file, label in zip(files, angle_labels):
        ct = _normalize_content_type(file.content_type or "", file.filename or "")
        if ct not in ALLOWED_TYPES:
            raise HTTPException(
                400, f"Unsupported file type: {ct}. Allowed: JPEG, PNG, HEIC, WebP."
            )

        content = await file.read()
        if len(content) > MAX_SIZE_BYTES:
            raise HTTPException(400, f"{file.filename} exceeds the 10 MB size limit.")

        try:
            jpeg_bytes = _to_jpeg_bytes(content)
        except (UnidentifiedImageError, Exception) as exc:
            raise HTTPException(
                400, f"{file.filename} is not a valid image: {exc}"
            )

        images.append({
            "base64": base64.standard_b64encode(jpeg_bytes).decode("utf-8"),
            "media_type": "image/jpeg",
            "angle_label": label,
        })

    return images


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    files: List[UploadFile] = File(...),
    angle_labels: List[str] = Form(...),
):
    images = await _process_uploads(files, angle_labels)
    try:
        result = await analyze_images(images)
        return AnalyzeResponse(success=True, result=result)
    except Exception as exc:
        return AnalyzeResponse(success=False, error=str(exc))


@router.post("/refine", response_model=AnalyzeResponse)
async def refine(
    files: List[UploadFile] = File(...),
    angle_labels: List[str] = Form(...),
    focus_zone_ids: List[str] = Form(...),
):
    if not focus_zone_ids:
        raise HTTPException(400, "At least one focus zone ID is required.")

    valid_zones = {"Z1", "Z2", "Z3", "Z4", "Z5", "Z6", "Z7", "Z8"}
    invalid = [z for z in focus_zone_ids if z not in valid_zones]
    if invalid:
        raise HTTPException(400, f"Invalid zone IDs: {invalid}")

    images = await _process_uploads(files, angle_labels)
    try:
        result = await refine_zone_analysis(images, focus_zone_ids)
        return AnalyzeResponse(success=True, result=result)
    except Exception as exc:
        return AnalyzeResponse(success=False, error=str(exc))
