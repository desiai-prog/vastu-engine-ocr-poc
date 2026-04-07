from __future__ import annotations
import uuid
from pathlib import Path
from urllib.parse import urlparse

from fastapi import APIRouter, BackgroundTasks, HTTPException

from schemas import OCRRequest, OCRJobResponse, OCRResultResponse, RoomDetection
from services import ocr_service

router = APIRouter()

# In-memory job store — sufficient for single-process usage
_jobs: dict[str, dict] = {}

UPLOADS_DIR = Path(__file__).parent.parent / "uploads"


def _url_to_local_path(image_url: str) -> Path:
    """Convert any URL form (absolute or relative) to a local uploads/ path.

    Handles both:
      - relative:  /uploads/abc123.png
      - absolute:  http://localhost:8000/uploads/abc123.png
    """
    path = urlparse(image_url).path   # extract just the path component
    name = path.lstrip("/")
    if name.startswith("uploads/"):
        name = name[len("uploads/"):]
    return UPLOADS_DIR / name


def _run_ocr_task(job_id: str, file_path: Path) -> None:
    try:
        rooms = ocr_service.run_ocr(str(file_path))
        room_models = [RoomDetection(**r) for r in rooms]
        _jobs[job_id] = {"status": "done", "rooms": room_models, "error": None}
    except Exception as e:
        _jobs[job_id] = {"status": "failed", "rooms": None, "error": str(e)}


@router.post("/ocr", response_model=OCRJobResponse)
async def start_ocr(body: OCRRequest, background_tasks: BackgroundTasks):
    file_path = _url_to_local_path(body.image_url)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Uploaded image not found.")

    job_id = uuid.uuid4().hex
    _jobs[job_id] = {"status": "processing", "rooms": None, "error": None}
    background_tasks.add_task(_run_ocr_task, job_id, file_path)
    return OCRJobResponse(job_id=job_id)


@router.get("/ocr/{job_id}", response_model=OCRResultResponse)
async def get_ocr_result(job_id: str):
    job = _jobs.get(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="OCR job not found.")

    return OCRResultResponse(
        job_id=job_id,
        status=job["status"],
        rooms=job["rooms"],
        error=job["error"],
    )
