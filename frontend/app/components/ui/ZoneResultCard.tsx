import { RoomZoneResult } from "../../lib/types";
import { ZONE_COLOURS } from "../../lib/vastuZones";

interface Props {
  result: RoomZoneResult;
}

export default function ZoneResultCard({ result }: Props) {
  const colour = ZONE_COLOURS[result.zone];

  return (
    <div className="flex items-center gap-4 px-5 py-3.5 rounded-xl border border-white/8 bg-white/2 hover:bg-white/4 transition-colors duration-150">
      {/* Colour swatch */}
      <div
        className="w-3 h-3 rounded-full flex-shrink-0"
        style={{ background: colour, boxShadow: `0 0 6px ${colour}60` }}
      />

      {/* Room name */}
      <span className="flex-1 text-sm text-gray-200 truncate" style={{ fontWeight: 300 }}>
        {result.label}
      </span>

      {/* Zone pill */}
      <span
        className="px-3 py-0.5 rounded-full text-xs border"
        style={{
          fontWeight: 400,
          letterSpacing: "0.08em",
          color: colour,
          borderColor: `${colour}40`,
          background: `${colour}15`,
        }}
      >
        {result.zone}
      </span>

      {/* Angle */}
      <span className="text-xs text-gray-600 font-mono w-14 text-right">
        {result.angleDeg.toFixed(1)}°
      </span>
    </div>
  );
}
