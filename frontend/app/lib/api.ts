const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface UploadResult {
  image_url: string;
  filename: string;
  width: number;
  height: number;
}

export interface OCRRoom {
  label: string;
  box: [[number, number], [number, number], [number, number], [number, number]];
  center_x: number;
  center_y: number;
}

export interface OCRPollResult {
  job_id: string;
  status: "processing" | "done" | "failed";
  rooms: OCRRoom[] | null;
  error: string | null;
}

export async function uploadFile(file: File): Promise<UploadResult> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/upload`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Upload failed");
  }
  const data = await res.json() as UploadResult;
  // Make the image_url absolute
  if (data.image_url.startsWith("/")) {
    data.image_url = `${API_BASE}${data.image_url}`;
  }
  return data;
}

export async function startOCR(imageUrl: string): Promise<string> {
  const res = await fetch(`${API_BASE}/api/ocr`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image_url: imageUrl }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "OCR start failed");
  }
  const data = await res.json() as { job_id: string };
  return data.job_id;
}

export async function pollOCR(jobId: string): Promise<OCRPollResult> {
  const res = await fetch(`${API_BASE}/api/ocr/${jobId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "OCR poll failed");
  }
  return res.json() as Promise<OCRPollResult>;
}

export interface VastuEvalRow {
  space_name: string;
  ideal_direction: string;
  direction_in_drawing: string;
  rank: number;
  recommended: string;
  vastu_correction_instructions: string;
}

export interface VastuEvalResult {
  rows: VastuEvalRow[];
  overall_score: number;
}

export async function evaluateVastu(
  rooms: { label: string; zone: string }[]
): Promise<VastuEvalResult> {
  const res = await fetch(`${API_BASE}/api/vastu/evaluate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rooms }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Vastu evaluation failed");
  }
  return res.json() as Promise<VastuEvalResult>;
}
