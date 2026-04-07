"use client";
import { useEffect, useState } from "react";
import { RoomZoneResult, Room } from "../../lib/types";
import { ZONE_COLOURS } from "../../lib/vastuZones";
import type { ZoneName } from "../../lib/types";
import { evaluateVastu, VastuEvalRow, VastuEvalResult } from "../../lib/api";

interface Props {
  zoneResults: RoomZoneResult[];
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  centerX: number;
  centerY: number;
  compassRotation: number;
  rooms: Room[];
}

const DIRECTIONS: { name: ZoneName; angle: number }[] = [
  { name: "East",       angle: 0   },
  { name: "North-East", angle: 45  },
  { name: "North",      angle: 90  },
  { name: "North-West", angle: 135 },
  { name: "West",       angle: 180 },
  { name: "South-West", angle: 225 },
  { name: "South",      angle: 270 },
  { name: "South-East", angle: 315 },
];

function pt(cx: number, cy: number, angleDeg: number, r: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

function wedgePath(cx: number, cy: number, startDeg: number, endDeg: number, r = 160): string {
  const [x1, y1] = pt(cx, cy, startDeg, r);
  const [x2, y2] = pt(cx, cy, endDeg,   r);
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2} ${y2} Z`;
}

function rankColor(rank: number): string {
  if (rank <= 2) return "#4ade80";   // green
  if (rank <= 5) return "#fbbf24";   // amber
  return "#f87171";                  // red
}

export default function Step5Results({
  zoneResults,
  imageUrl,
  imageWidth,
  imageHeight,
  centerX,
  centerY,
  compassRotation,
  rooms,
}: Props) {
  const [evalResult, setEvalResult] = useState<VastuEvalResult | null>(null);
  const [evalLoading, setEvalLoading] = useState(true);
  const [evalError, setEvalError] = useState<string | null>(null);

  const zoneById: Record<string, ZoneName> = {};
  for (const r of zoneResults) zoneById[r.id] = r.zone;

  useEffect(() => {
    if (rooms.length === 0) {
      setEvalLoading(false);
      return;
    }
    const payload = rooms.map((r) => ({
      label: r.label,
      zone: zoneById[r.id] ?? "North",
    }));
    evaluateVastu(payload)
      .then((result) => { setEvalResult(result); setEvalLoading(false); })
      .catch((e: unknown) => {
        setEvalError(e instanceof Error ? e.message : "Evaluation failed");
        setEvalLoading(false);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cx = imageWidth  > 0 ? (centerX / imageWidth)  * 100 : 50;
  const cy = imageHeight > 0 ? (centerY / imageHeight) * 100 : 50;
  const PILL_H = 2.6;
  const FONT_SIZE = 1.4;

  return (
    <div className="flex h-full gap-0 overflow-hidden">

      {/* ── Left: Vastu evaluation table ── */}
      <div className="w-[520px] flex-shrink-0 flex flex-col overflow-hidden border-r border-white/6">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/6">
          <p className="text-[10px] text-gray-600 tracking-[0.35em] uppercase" style={{ fontWeight: 300 }}>
            Vāstu Analysis
          </p>
          <h2 className="text-xl text-white mt-0.5" style={{ fontWeight: 200 }}>
            Evaluation Report
          </h2>
        </div>

        {/* Table content */}
        <div className="flex-1 overflow-y-auto">
          {evalLoading && (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-500">
              <svg className="animate-spin w-6 h-6 text-indigo-400" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-xs tracking-widest uppercase" style={{ fontWeight: 300 }}>
                Evaluating with Claude…
              </p>
            </div>
          )}

          {evalError && (
            <div className="flex items-center justify-center h-full px-6">
              <p className="text-xs text-red-400 text-center">{evalError}</p>
            </div>
          )}

          {!evalLoading && !evalError && evalResult && (() => {
            const { rows, overall_score } = evalResult;
            const scoreColor = overall_score >= 80 ? "#4ade80" : overall_score >= 60 ? "#fbbf24" : "#f87171";
            const scoreLabel = overall_score >= 80 ? "Excellent" : overall_score >= 60 ? "Good" : overall_score >= 40 ? "Fair" : "Needs Improvement";
            // SVG circle gauge
            const R = 28, CIRC = 2 * Math.PI * R;
            const dash = (overall_score / 100) * CIRC;
            return (
              <>
                {/* Score widget */}
                <div className="px-5 py-4 border-b border-white/6 flex items-center gap-5">
                  <svg width="72" height="72" viewBox="0 0 72 72">
                    <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                    <circle
                      cx="36" cy="36" r={R} fill="none"
                      stroke={scoreColor} strokeWidth="5"
                      strokeDasharray={`${dash} ${CIRC}`}
                      strokeLinecap="round"
                      transform="rotate(-90 36 36)"
                      style={{ transition: "stroke-dasharray 0.6s ease" }}
                    />
                    <text x="36" y="33" textAnchor="middle" dominantBaseline="central"
                      fill={scoreColor} fontSize="12" fontWeight="600"
                      style={{ fontFamily: "system-ui, sans-serif" }}>
                      {Math.round(overall_score)}
                    </text>
                    <text x="36" y="46" textAnchor="middle" dominantBaseline="central"
                      fill="rgba(156,163,175,0.7)" fontSize="6"
                      style={{ fontFamily: "system-ui, sans-serif", letterSpacing: "0.05em" }}>
                      / 100
                    </text>
                  </svg>
                  <div>
                    <p className="text-[10px] text-gray-600 tracking-[0.3em] uppercase" style={{ fontWeight: 300 }}>
                      Overall Vastu Score
                    </p>
                    <p className="text-lg mt-0.5" style={{ color: scoreColor, fontWeight: 300, letterSpacing: "0.05em" }}>
                      {scoreLabel}
                    </p>
                    <p className="text-[10px] text-gray-600 mt-0.5" style={{ fontWeight: 300 }}>
                      Based on {rows.length} room{rows.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {/* Room table */}
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="sticky top-0 bg-[#020409] border-b border-white/8">
                      <th className="px-3 py-2.5 text-[9px] text-gray-600 tracking-[0.3em] uppercase font-normal w-6">#</th>
                      <th className="px-3 py-2.5 text-[9px] text-gray-600 tracking-[0.3em] uppercase font-normal">Space</th>
                      <th className="px-3 py-2.5 text-[9px] text-gray-600 tracking-[0.3em] uppercase font-normal">Ideal</th>
                      <th className="px-3 py-2.5 text-[9px] text-gray-600 tracking-[0.3em] uppercase font-normal">Current</th>
                      <th className="px-3 py-2.5 text-[9px] text-gray-600 tracking-[0.3em] uppercase font-normal text-center">Rank</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => {
                      const rc = rankColor(row.rank);
                      return (
                        <tr key={i} className="border-b border-white/4 hover:bg-white/2 transition-colors">
                          <td className="px-3 py-3 text-[10px] text-gray-600">{i + 1}</td>
                          <td className="px-3 py-3">
                            <p className="text-[11px] text-white" style={{ fontWeight: 400 }}>{row.space_name}</p>
                            <p className="text-[9px] text-gray-600 mt-0.5 leading-relaxed" style={{ fontWeight: 300 }}>
                              {row.vastu_correction_instructions}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-[10px] text-green-400 whitespace-nowrap" style={{ fontWeight: 400 }}>
                            {row.ideal_direction}
                          </td>
                          <td className="px-3 py-3 text-[10px] text-gray-400 whitespace-nowrap">
                            {row.direction_in_drawing}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className="inline-block w-6 h-6 rounded-full text-[10px] leading-6 text-center font-bold"
                              style={{ background: `${rc}22`, color: rc, border: `1px solid ${rc}55` }}
                            >
                              {row.rank}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            );
          })()}

          {!evalLoading && !evalError && !evalResult && rooms.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <p className="text-xs text-gray-600">No rooms to evaluate.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: floor plan with zone overlay ── */}
      <div className="flex-1 min-w-0 flex items-center justify-center px-6 py-6 overflow-hidden">
        <div
          className="relative rounded-xl border border-white/8 bg-white/2 overflow-hidden"
          style={{
            aspectRatio: imageWidth > 0 && imageHeight > 0 ? `${imageWidth}/${imageHeight}` : "1/1",
            maxHeight: "calc(100vh - 120px)",
            maxWidth: "100%",
            height: "calc(100vh - 120px)",
          }}
        >
          <img
            src={imageUrl}
            alt="Floor plan"
            className="absolute inset-0 w-full h-full"
            style={{ objectFit: "fill" }}
            draggable={false}
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            overflow="hidden"
            className="absolute inset-0 w-full h-full"
            style={{ pointerEvents: "none" }}
          >
            <defs>
              <clipPath id="step5-clip">
                <rect x="0" y="0" width="100" height="100" />
              </clipPath>
            </defs>

            <g clipPath="url(#step5-clip)">
              {/* Zone wedges */}
              {DIRECTIONS.map((dir) => {
                const colour = ZONE_COLOURS[dir.name];
                const mid = dir.angle + compassRotation;
                return (
                  <path
                    key={dir.name}
                    d={wedgePath(cx, cy, mid - 22.5, mid + 22.5)}
                    fill={colour}
                    fillOpacity={0.18}
                    stroke={colour}
                    strokeOpacity={0.35}
                    strokeWidth={0.2}
                  />
                );
              })}

              {/* Direction labels */}
              {DIRECTIONS.map((dir) => {
                const colour = ZONE_COLOURS[dir.name];
                const mid = dir.angle + compassRotation;
                const [lx, ly] = pt(cx, cy, mid, 14);
                if (lx < 1 || lx > 99 || ly < 1 || ly > 99) return null;
                return (
                  <text
                    key={dir.name}
                    x={lx} y={ly}
                    textAnchor="middle" dominantBaseline="central"
                    fill={colour} fontSize={1.8} fontWeight={700}
                    style={{ fontFamily: "system-ui, sans-serif" }}
                  >
                    {dir.name.replace("North-", "N-").replace("South-", "S-")}
                  </text>
                );
              })}

              {/* Cardinal direction lines (N, S, E, W) */}
              {[0, 90, 180, 270].map((cardinalAngle) => {
                const eff = cardinalAngle + compassRotation;
                const [x2, y2] = pt(cx, cy, eff, 160);
                return (
                  <line
                    key={cardinalAngle}
                    x1={cx} y1={cy} x2={x2} y2={y2}
                    stroke="#991b1b" strokeWidth={0.5} strokeOpacity={0.85}
                  />
                );
              })}

              {/* Brahmasthān center */}
              <circle cx={cx} cy={cy} r={1.2} fill="#f97316" fillOpacity={0.9}
                stroke="rgba(255,255,255,0.8)" strokeWidth={0.4} />
              <circle cx={cx} cy={cy} r={3} fill="none"
                stroke="#f97316" strokeOpacity={0.4} strokeWidth={0.3} strokeDasharray="0.8 0.8" />

              {/* Room labels */}
              {rooms.map((room) => {
                const zone = zoneById[room.id];
                const colour = zone ? ZONE_COLOURS[zone] : "#ffffff";
                const rx = (room.centerX / imageWidth)  * 100;
                const ry = (room.centerY / imageHeight) * 100;
                const pillW = Math.min(room.label.length * 1.1 + 2.4, 28);
                const pillY = ry - PILL_H - 1.0 < 0.5 ? ry + 1.0 : ry - PILL_H - 1.0;
                const pillX = Math.max(0.3, Math.min(99.7 - pillW, rx - pillW / 2));
                return (
                  <g key={room.id}>
                    <line x1={rx} y1={pillY + PILL_H} x2={rx} y2={ry - 1.0}
                      stroke={colour} strokeWidth={0.25} strokeOpacity={0.5} />
                    <rect x={pillX} y={pillY} width={pillW} height={PILL_H}
                      rx={1.3} fill={colour} fillOpacity={0.88} />
                    <text x={pillX + pillW / 2} y={pillY + PILL_H / 2}
                      textAnchor="middle" dominantBaseline="central"
                      fill="rgba(2,4,9,0.95)" fontSize={FONT_SIZE} fontWeight={700}
                      style={{ fontFamily: "system-ui, sans-serif" }}>
                      {room.label}
                    </text>
                    <circle cx={rx} cy={ry} r={1.0} fill={colour} fillOpacity={0.95}
                      stroke="rgba(255,255,255,0.7)" strokeWidth={0.35} />
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
