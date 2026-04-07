from __future__ import annotations
import logging
import re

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


def run_ocr(image_path: str) -> list[dict]:
    """
    Run PaddleOCR predict() on *image_path* and return detected room labels.

    Returns:
        [{ "label", "box" (original coords), "center_x", "center_y" }]
    """
    ocr = _get_ocr()
    result = ocr.predict(image_path)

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
    return rooms
