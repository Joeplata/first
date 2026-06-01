import base64
import io

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

from models.schemas import AnalyzeResponse
from services.claude_service import analyze_images

router = APIRouter()

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/heic", "image/webp"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10MB


def _to_jpeg_bytes(content: bytes, content_type: str) -> bytes:
    """Convert any supported image format to JPEG bytes."""
    buf = io.BytesIO(content)
    img = Image.open(buf)
    if img.mode in ("RGBA", "P"):
        img = img.convert("RGB")
    out = io.BytesIO()
    img.save(out, format="JPEG", quality=90)
    return out.getvalue()


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    files: list[UploadFile] = File(...),
    angle_labels: list[str] = Form(...),
):
    if not (1 <= len(files) <= 5):
        raise HTTPException(400, "Please upload between 1 and 5 photos.")

    if len(files) != len(angle_labels):
        raise HTTPException(400, "Each file needs a corresponding angle label.")

    images = []
    for file, label in zip(files, angle_labels):
        # Normalize content_type — browsers sometimes send empty strings for HEIC
        ct = (file.content_type or "").lower()
        if not ct or ct == "application/octet-stream":
            name = (file.filename or "").lower()
            if name.endswith(".heic") or name.endswith(".heif"):
                ct = "image/heic"
            elif name.endswith(".jpg") or name.endswith(".jpeg"):
                ct = "image/jpeg"
            elif name.endswith(".png"):
                ct = "image/png"
            elif name.endswith(".webp"):
                ct = "image/webp"

        if ct not in ALLOWED_TYPES:
            raise HTTPException(400, f"Unsupported file type: {ct}. Allowed: JPEG, PNG, HEIC, WebP.")

        content = await file.read()
        if len(content) > MAX_SIZE_BYTES:
            raise HTTPException(400, f"{file.filename} exceeds the 10 MB size limit.")

        # Validate and normalise to JPEG (handles HEIC and ensures Claude compatibility)
        try:
            jpeg_bytes = _to_jpeg_bytes(content, ct)
        except (UnidentifiedImageError, Exception) as exc:
            raise HTTPException(400, f"{file.filename} could not be read as a valid image: {exc}")

        b64 = base64.standard_b64encode(jpeg_bytes).decode("utf-8")
        images.append({
            "base64": b64,
            "media_type": "image/jpeg",
            "angle_label": label,
        })

    try:
        result = await analyze_images(images)
        return AnalyzeResponse(success=True, result=result)
    except Exception as exc:
        return AnalyzeResponse(success=False, error=str(exc))
