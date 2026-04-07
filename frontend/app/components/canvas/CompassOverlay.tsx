"use client";

/**
 * Compass overlay rendered as an SVG ring around the floor plan.
 *
 * Key geometry decisions:
 *  - viewBox is 0 0 100 100, centre at (50,50)
 *  - preserveAspectRatio="xMidYMid meet" keeps the circle perfectly round on
 *    any rectangular container — the ring always appears as a circle.
 *  - R_OUTER = 49  (touches the edges of the 100×100 viewBox)
 *  - R_INNER = 40  (ring is only 9 units wide ≈ 18% of the radius, thin frame)
 *  - Direction labels sit at mid-ring radius (44.5)
 *  - Degree numbers sit just outside the ring (radius ~52, overflows viewBox)
 */

const CX = 50;
const CY = 50;
const R_OUTER = 49;
const R_INNER = 44;                     // thin ring: only 5 units wide ≈ 10% of radius
const R_MID = (R_OUTER + R_INNER) / 2; // 46.5 — label radius inside ring
const R_DEG_LABEL = R_OUTER + 5;        // degree numbers outside the ring

const DIRECTIONS = [
  { name: "E",   fullName: "East",       angle: 0,   color: "#60a5fa" },
  { name: "NE",  fullName: "North-East", angle: 45,  color: "#86efac" },
  { name: "N",   fullName: "North",      angle: 90,  color: "#4ade80" },
  { name: "NW",  fullName: "North-West", angle: 135, color: "#a3e635" },
  { name: "W",   fullName: "West",       angle: 180, color: "#facc15" },
  { name: "SW",  fullName: "South-West", angle: 225, color: "#fb923c" },
  { name: "S",   fullName: "South",      angle: 270, color: "#f87171" },
  { name: "SE",  fullName: "South-East", angle: 315, color: "#2dd4bf" },
];

/** Convert polar (standard math, 0°=right, 90°=up) → SVG (y-down) cartesian */
function p(angleDeg: number, r: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY - r * Math.sin(rad)];
}

/** Build SVG path for one annular sector (startDeg → endDeg, CCW in math space) */
function sector(startDeg: number, endDeg: number, rOut: number, rIn: number): string {
  const [ox1, oy1] = p(startDeg, rOut);
  const [ox2, oy2] = p(endDeg,   rOut);
  const [ix2, iy2] = p(endDeg,   rIn);
  const [ix1, iy1] = p(startDeg, rIn);
  // SVG arc: going from startDeg to endDeg in math-CCW = SVG-CW = sweep-flag=0
  return [
    `M ${ox1} ${oy1}`,
    `A ${rOut} ${rOut} 0 0 0 ${ox2} ${oy2}`,
    `L ${ix2} ${iy2}`,
    `A ${rIn} ${rIn} 0 0 1 ${ix1} ${iy1}`,
    "Z",
  ].join(" ");
}

interface Props {
  /** Degrees the compass dial has been rotated clockwise by the user */
  rotation: number;
}

export default function CompassOverlay({ rotation }: Props) {
  return (
    // Outer wrapper fills the parent overlay slot
    <div className="absolute inset-0" style={{ pointerEvents: "none" }}>

      {/* ── Rotating dial: coloured sectors + tick marks + labels ── */}
      <svg
        viewBox="-8 -8 116 116"   // extra space for labels that overflow R_OUTER
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full"
        overflow="visible"
        style={{
          transform: `rotate(${-rotation}deg)`,
          transformOrigin: "50% 50%",
          transition: "transform 0.25s ease",
        }}
        aria-hidden
      >
        {/* Coloured arc segments */}
        {DIRECTIONS.map((dir) => (
          <path
            key={dir.name}
            d={sector(dir.angle - 22.5, dir.angle + 22.5, R_OUTER, R_INNER)}
            fill={dir.color}
            fillOpacity={0.55}
            stroke={dir.color}
            strokeOpacity={0.6}
            strokeWidth={0.15}
          />
        ))}

        {/* Tick marks every 22.5° — short, just inside the outer rim */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = i * 22.5;
          const isMajor = i % 2 === 0;
          const [x1, y1] = p(a, R_INNER + 0.3);
          const [x2, y2] = p(a, R_OUTER - 0.3);
          return (
            <line
              key={i} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="rgba(255,255,255,0.6)"
              strokeWidth={isMajor ? 0.4 : 0.2}
            />
          );
        })}

        {/* Direction labels sit just OUTSIDE the ring (more legible than inside the thin band) */}
        {DIRECTIONS.map((dir) => {
          const [tx, ty] = p(dir.angle, R_DEG_LABEL + 2);
          const isMajorDir = dir.name.length === 1; // N, E, S, W
          const fontSize = isMajorDir ? 4.5 : 3;
          return (
            <text
              key={dir.name}
              x={tx} y={ty}
              textAnchor="middle"
              dominantBaseline="central"
              fill={dir.color}
              fontSize={fontSize}
              fontWeight={700}
              style={{ fontFamily: "system-ui, sans-serif", pointerEvents: "none" }}
            >
              {dir.name}
            </text>
          );
        })}

        {/* Degree numbers between direction labels, every 45° (at the diagonal intercardinals) */}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => {
          const [tx, ty] = p(a, R_DEG_LABEL + 2);
          const display = Math.round(((90 - a) + 360) % 360);
          return (
            <text
              key={a}
              x={tx} y={ty}
              textAnchor="middle"
              dominantBaseline="central"
              fill="rgba(255,255,255,0.35)"
              fontSize={2.2}
              fontWeight={300}
              style={{ fontFamily: "system-ui, monospace" }}
            >
              {display}°
            </text>
          );
        })}
      </svg>

      {/* ── Static ring borders (non-rotating) ── */}
      <svg
        viewBox="-8 -8 116 116"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 w-full h-full"
        overflow="visible"
        aria-hidden
      >
        <circle cx={CX} cy={CY} r={R_OUTER} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={0.5} />
        <circle cx={CX} cy={CY} r={R_INNER} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={0.4} />
        {/* Subtle dark overlay outside the ring to separate floor plan from background */}
        <circle cx={CX} cy={CY} r={R_INNER} fill="none" />
      </svg>
    </div>
  );
}
