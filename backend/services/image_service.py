from __future__ import annotations
import io
from pathlib import Path

from PIL import Image

ALLOWED_TYPES = {"image/jpeg", "image/png", "application/pdf"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def validate_file(content_type: str, size: int) -> None:
    if content_type not in ALLOWED_TYPES:
        raise ValueError(f"Unsupported file type: {content_type}. Use JPG, PNG, or PDF.")
    if size > MAX_SIZE_BYTES:
        raise ValueError(f"File too large ({size / 1024 / 1024:.1f} MB). Maximum is 10 MB.")


def pdf_first_page_to_png(data: bytes) -> bytes:
    """Render the first page of a PDF to PNG bytes at 2× resolution."""
    import fitz  # PyMuPDF

    doc = fitz.open(stream=data, filetype="pdf")
    page = doc.load_page(0)
    mat = fitz.Matrix(2, 2)
    pix = page.get_pixmap(matrix=mat)
    return pix.tobytes("png")


def get_image_dimensions(data: bytes) -> tuple[int, int]:
    """Return (width, height) of image bytes."""
    img = Image.open(io.BytesIO(data))
    return img.width, img.height
