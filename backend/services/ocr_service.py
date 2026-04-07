from __future__ import annotations
import logging
import re
import io
from pathlib import Path
from PIL import Image

logger = logging.getLogger(__name__)

_ocr_instance = None

CONFIDENCE_THRESHOLD = 0.6
_NOISE = re.compile(r"^[\d\s.,:;°/±×xX+\-\(\)\[\]%'\"#@!?|_~`]+$")

# Whole-word room keyword pattern — matches only if a keyword appears as a
# complete word (not as a fragment of a longer word like "entry visitor management")
_ROOM_PATTERN = re.compile(
    r"\b("
    r"bedroom|bed\s*room|master|kitchen|dining|living|drawing|hall|"
    r"bathroom|bath|toilet|wc|powder|washroom|lavatory|"
    r"lobby|foyer|entrance|entry|porch|verandah|veranda|"
    r"balcony|terrace|passage|corridor|staircase|stair|lift|"
    r"store|storage|storeroom|utility|pantry|"
    r"servant|maid|garage|parking|car\s*porch|car\s*park|"
    r"puja|pooja|prayer|study|office|library|gym|pool|courtyard|"
    r"guest|kids|children|room|handyman|courtyard|"
    r"closet|wardrobe|dressing"
    r")\b",
    re.IGNORECASE,
)


def _get_ocr():
    global _ocr_instance
    if _ocr_instance is None:
        from paddleocr import PaddleOCR
        _ocr_instance = PaddleOCR(use_angle_cls=False, lang="en")
    return _ocr_instance


def _preprocess_image_for_ocr(image_path: str) -> str:
    """
    Preprocess image for improved OCR: grayscale, contrast enhance, upscale if needed.
    Saves preprocessed image to temp file and returns path.
    
    Args:
        image_path: Path to original image
        
    Returns:
        Path to preprocessed image (in temp location)
    """
    import cv2
    import numpy as np
    from tempfile import NamedTemporaryFile
    
    # Load image
    img = cv2.imread(image_path)
    if img is None:
        logger.warning(f"Could not load image at {image_path}, using original")
        return image_path
    
    height, width = img.shape[:2]
    min_dim = min(width, height)
    
    # Upscale if low-resolution
    LOW_RES_THRESHOLD = 300
    TARGET_MIN_DIM = 800
    
    if min_dim < LOW_RES_THRESHOLD:
        scale_factor = max(1.5, TARGET_MIN_DIM / min_dim)
        new_width = int(width * scale_factor)
        new_height = int(height * scale_factor)
        img = cv2.resize(img, (new_width, new_height), interpolation=cv2.INTER_LANCZOS4)
        logger.info(f"Upscaled image {width}x{height} → {new_width}x{new_height}")
    
    # Convert to grayscale
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    enhanced = clahe.apply(gray)
    
    # Slight Gaussian blur to reduce noise, then sharpen
    blurred = cv2.GaussianBlur(enhanced, (3, 3), 0)
    sharpened = cv2.addWeighted(enhanced, 1.5, blurred, -0.5, 0)
    
    # Save preprocessed image to temp file
    temp_file = NamedTemporaryFile(delete=False, suffix=".png")
    cv2.imwrite(temp_file.name, sharpened)
    temp_file.close()
    
    logger.info(f"Preprocessed image saved to {temp_file.name}")
    return temp_file.name


def run_ocr(image_path: str) -> list[dict]:
    """
    Run PaddleOCR predict() on *image_path* and return detected room labels.
    
    Preprocesses the image first for better detection on low-res floor plans.

    Returns:
        [{ "label", "box" (original coords), "center_x", "center_y" }]
    """
    # Preprocess image for better OCR
    processed_image_path = _preprocess_image_for_ocr(image_path)
    
    ocr = _get_ocr()
    result = ocr.predict(processed_image_path)

    rooms: list[dict] = []
    if not result or not result[0]:
        return rooms

    ocr_result = result[0]
    texts = ocr_result["rec_texts"]
    scores = ocr_result["rec_scores"]
    polys = ocr_result["rec_polys"]

    for text, confidence, box_raw in zip(texts, scores, polys):
        if confidence < CONFIDENCE_THRESHOLD:
            continue
        text = text.strip()
        if len(text) < 2 or _NOISE.match(text):
            continue
        if len(text) > 35 or len(text.split()) > 4:
            continue
        if not _ROOM_PATTERN.search(text):
            continue

        box = [[float(p[0]), float(p[1])] for p in box_raw]
        n = len(box)
        cx = sum(p[0] for p in box) / n
        cy = sum(p[1] for p in box) / n

        rooms.append({
            "label": text,
            "box": box,
            "center_x": cx,
            "center_y": cy,
        })

    logger.info(f"OCR: detected {len(rooms)} room labels in {image_path}")
    
    # Clean up temp file
    if processed_image_path != image_path:
        try:
            Path(processed_image_path).unlink()
        except Exception as e:
            logger.warning(f"Could not clean up temp file {processed_image_path}: {e}")
    
    return rooms