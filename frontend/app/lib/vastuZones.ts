import { ZoneName } from "./types";

/**
 * Zone boundaries (0° = East, counter-clockwise = North at 90°, etc.)
 * Each entry: [name, startDeg, endDeg] where the zone spans startDeg → endDeg
 * East wraps around 0° so it is handled specially.
 */
const ZONE_BOUNDARIES: [ZoneName, number, number][] = [
  ["North-East",  22.5,  67.5],
  ["North",       67.5, 112.5],
  ["North-West", 112.5, 157.5],
  ["West",       157.5, 202.5],
  ["South-West", 202.5, 247.5],
  ["South",      247.5, 292.5],
  ["South-East", 292.5, 337.5],
  // East: 337.5 → 360 OR 0 → 22.5  (fallthrough / default)
];

function angleToZone(deg: number): ZoneName {
  // Normalize to [0, 360)
  const a = ((deg % 360) + 360) % 360;
  for (const [name, start, end] of ZONE_BOUNDARIES) {
    if (a >= start && a < end) return name;
  }
  return "East"; // 337.5–360 and 0–22.5
}

/**
 * Compute the Vastu zone for a room given:
 *  - Room centre and Brahmasthan centre in IMAGE pixel coords
 *  - compassRotation: how many degrees clockwise the compass dial has been
 *    rotated. When 0, image-up = North.
 */
export function getZone(
  roomCenterX: number,
  roomCenterY: number,
  brahmaX: number,
  brahmaY: number,
  compassRotation: number
): ZoneName {
  const dx = roomCenterX - brahmaX;
  // Flip Y because image Y increases downward (up = North when rotation = 0)
  const dy = brahmaY - roomCenterY;

  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360; // 0–360

  // Apply compass rotation: if compass dial is rotated clockwise by N degrees,
  // real-world North is N degrees clockwise from image-up.
  const realAngle = (angle - compassRotation + 360) % 360;
  return angleToZone(realAngle);
}

export function getAngleDeg(
  roomCenterX: number,
  roomCenterY: number,
  brahmaX: number,
  brahmaY: number,
  compassRotation: number
): number {
  const dx = roomCenterX - brahmaX;
  const dy = brahmaY - roomCenterY;
  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return (angle - compassRotation + 360) % 360;
}

/** Colour associated with each Vastu zone */
export const ZONE_COLOURS: Record<ZoneName, string> = {
  East:         "#60a5fa",
  "North-East": "#86efac",
  North:        "#4ade80",
  "North-West": "#a3e635",
  West:         "#facc15",
  "South-West": "#fb923c",
  South:        "#f87171",
  "South-East": "#2dd4bf",
};
