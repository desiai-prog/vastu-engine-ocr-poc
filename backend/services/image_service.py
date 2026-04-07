from __future__ import annotations
import io
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageEnhance

ALLOWED_TYPES = {"image/jpeg", "image/png", "application/pdf"}
MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB

# OCR preprocessing thresholds
LOW_RES_THRESHOLD = 300  # Upscale if either dimension is below this
TARGET_OCR_MIN_DIM = 800  # Target minimum dimension for OCR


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


def preprocess_for_ocr(image_data: bytes) -> bytes:
    """
    Preprocess image for improved OCR detection on low-resolution floor plans.
    
    Steps:
    1. Convert to grayscale for better text detection
    2. Upscale if image is low-resolution
    3. Enhance contrast using CLAHE (Contrast Limited Adaptive Histogram Equalization)
    4. Apply mild sharpening to improve text clarity
    
    Returns:
        PNG bytes of the preprocessed image
    """
    # Load image into PIL
    img_pil = Image.open(io.BytesIO(image_data))
    
    # Convert to RGB if necessary (handles RGBA, palette, etc.)
    if img_pil.mode != "RGB":
        img_pil = img_pil.convert("RGB")
    
    # Get dimensions
    width, height = img_pil.size
    min_dim = min(width, height)
    
    # Upscale low-resolution images
    if min_dim < LOW_RES_THRESHOLD:
        scale_factor = max(1.5, TARGET_OCR_MIN_DIM / min_dim)
        new_width = int(width * scale_factor)
        new_height = int(height * scale_factor)
        # Use LANCZOS for high-quality upscaling
        img_pil = img_pil.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    # Convert to grayscale for better text detection
    img_gray = img_pil.convert("L")
    
    # Convert to OpenCV format (numpy array) for advanced processing
    img_cv = cv2.cvtColor(np.array(img_pil), cv2.COLOR_RGB2GRAY)
    
    # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
    # This enhances local contrast without amplifying noise
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    img_clahe = clahe.apply(img_cv)
    
    # Optional: Apply slight Gaussian blur to reduce noise, then sharpen
    # This helps with noisy low-res images
    img_blurred = cv2.GaussianBlur(img_clahe, (3, 3), 0)
    
    # Unsharp mask for sharpening
    img_sharpened = cv2.addWeighted(img_clahe, 1.5, img_blurred, -0.5, 0)
    
    # Convert back to PIL Image
    img_result = Image.fromarray(img_sharpened)
    
    # Save to PNG bytes
    output = io.BytesIO()
    img_result.save(output, format="PNG")
    output.seek(0)
    return output.getvalue()


def preprocess_for_ocr_alternative(image_data: bytes) -> bytes:
    """
    Alternative preprocessing using PIL only (no OpenCV dependency).
    Useful if you want to minimize external dependencies.
    
    Steps:
    1. Convert to grayscale
    2. Upscale if low-resolution
    3. Increase contrast with PIL's ImageEnhance
    4. Apply sharpening
    
    Returns:
        PNG bytes of the preprocessed image
    """
    img_pil = Image.open(io.BytesIO(image_data))
    
    # Convert to RGB if necessary
    if img_pil.mode != "RGB":
        img_pil = img_pil.convert("RGB")
    
    width, height = img_pil.size
    min_dim = min(width, height)
    
    # Upscale low-resolution images
    if min_dim < LOW_RES_THRESHOLD:
        scale_factor = max(1.5, TARGET_OCR_MIN_DIM / min_dim)
        new_width = int(width * scale_factor)
        new_height = int(height * scale_factor)
        img_pil = img_pil.resize((new_width, new_height), Image.Resampling.LANCZOS)
    
    # Convert to grayscale
    img_gray = img_pil.convert("L")
    
    # Enhance contrast
    contrast_enhancer = ImageEnhance.Contrast(img_gray)
    img_contrast = contrast_enhancer.enhance(1.8)  # 1.8x contrast boost
    
    # Enhance sharpness
    sharpness_enhancer = ImageEnhance.Sharpness(img_contrast)
    img_sharp = sharpness_enhancer.enhance(1.5)  # 1.5x sharpness
    
    # Save to PNG bytes
    output = io.BytesIO()
    img_sharp.save(output, format="PNG")
    output.seek(0)
    return output.getvalue()