export interface Room {
  id: string;
  label: string;
  /** Original OCR quad; null for manually-added rooms */
  box: [[number, number], [number, number], [number, number], [number, number]] | null;
  /** Adjustable centre in image pixel coordinates */
  centerX: number;
  centerY: number;
}

export interface RoomZoneResult {
  id: string;
  label: string;
  zone: ZoneName;
  angleDeg: number;
}

export type ZoneName =
  | "East"
  | "North-East"
  | "North"
  | "North-West"
  | "West"
  | "South-West"
  | "South"
  | "South-East";

export interface WizardState {
  // Step 1
  imageUrl: string | null;
  imageFilename: string | null;
  imageWidth: number;
  imageHeight: number;

  // Step 2
  compassRotation: number; // 0–359.9° in 22.5° increments
  zoomLevel: number;       // 1–3
  isFlipped: boolean;

  // Step 3
  centerX: number; // image pixel coords
  centerY: number;

  // Step 4
  ocrJobId: string | null;
  ocrStatus: "idle" | "loading" | "done" | "failed";
  ocrError: string | null;
  rooms: Room[];

  // Step 5
  zoneResults: RoomZoneResult[] | null;
}

export interface VastuEvalRow {
  space_name: string;
  ideal_direction: string;
  direction_in_drawing: string;
  rank: number;
  recommended: string;
  vastu_correction_instructions: string;
}

export const INITIAL_WIZARD_STATE: WizardState = {
  imageUrl: null,
  imageFilename: null,
  imageWidth: 0,
  imageHeight: 0,
  compassRotation: 0,
  zoomLevel: 1,
  isFlipped: false,
  centerX: 0,
  centerY: 0,
  ocrJobId: null,
  ocrStatus: "idle",
  ocrError: null,
  rooms: [],
  zoneResults: null,
};
