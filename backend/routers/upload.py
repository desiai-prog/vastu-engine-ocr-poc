from __future__ import annotations
import io
import uuid
from pathlib import Path

import aiofiles
from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import JSONResponse

from schemas import UploadResponse
from services.image_service import validate_file, pdf_first_page_to_png, get_image_dimensions

router = APIRouter()

UPLOADS_DIR = Path(__file__).parent.parent / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)


@router.post("/upload", response_model=UploadResponse)
async def upload_floor_plan(file: UploadFile = File(...)):
    data = await file.read()

    # Validate
    content_type = file.content_type or ""
    # Treat octet-stream as pdf if filename ends in .pdf
    if content_type == "application/octet-stream" and file.filename and file.filename.lower().endswith(".pdf"):
        content_type = "application/pdf"

    try:
        validate_file(content_type, len(data))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Convert PDF → PNG (first page only)
    if content_type == "application/pdf":
        try:
            data = pdf_first_page_to_png(data)
        except Exception as e:
            raise HTTPException(status_code=422, detail=f"Could not process PDF: {e}")

    # Get dimensions
    try:
        width, height = get_image_dimensions(data)
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not read image dimensions: {e}")

    #TODO: why is this saving as png, if jpeg, don't save it as png
    # Save to disk
    filename = f"{uuid.uuid4().hex}.png"
    dest = UPLOADS_DIR / filename
    async with aiofiles.open(dest, "wb") as f:
        await f.write(data)

    return UploadResponse(
        image_url=f"/uploads/{filename}",
        filename=file.filename or filename,
        width=width,
        height=height,
    )
