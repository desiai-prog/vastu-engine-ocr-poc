from __future__ import annotations
from typing import Literal
from pydantic import BaseModel, Field


class UploadResponse(BaseModel):
    image_url: str
    filename: str
    width: int
    height: int


class OCRRequest(BaseModel):
    image_url: str


class OCRJobResponse(BaseModel):
    job_id: str


class RoomDetection(BaseModel):
    label: str
    box: list[list[float]]  # [[x1,y1],[x2,y1],[x2,y2],[x1,y2]]
    center_x: float
    center_y: float


class OCRResultResponse(BaseModel):
    job_id: str
    status: Literal["processing", "done", "failed"]
    rooms: list[RoomDetection] | None = None
    error: str | None = None


# ── Vastu evaluation ──────────────────────────────────────────────────────────

class VastuRoomInput(BaseModel):
    label: str
    zone: str


class VastuEvalRequest(BaseModel):
    rooms: list[VastuRoomInput]


class VastuEvalRow(BaseModel):
    space_name: str
    ideal_direction: str
    direction_in_drawing: str
    rank: int = Field(ge=1, le=8)
    recommended: str
    vastu_correction_instructions: str


class VastuEvalResponse(BaseModel):
    rows: list[VastuEvalRow]
    overall_score: float  # 0–100, higher is better
