"use client";
import { useCallback, useState } from "react";
import { Room } from "../../lib/types";

const ROOM_COLOURS = [
  "#60a5fa", "#f87171", "#34d399", "#fbbf24", "#a78bfa",
  "#f472b6", "#2dd4bf", "#fb923c", "#818cf8", "#86efac",
  "#e879f9", "#67e8f9",
];

interface Props {
  rooms: Room[];
  imageWidth: number;
  imageHeight: number;
  onRoomCenterChange: (id: string, centerX: number, centerY: number) => void;
  onRoomDelete: (id: string) => void;
}

function colourForIndex(i: number) {
  return ROOM_COLOURS[i % ROOM_COLOURS.length];
}

interface DragState {
  roomId: string;
  startX: number;
  startY: number;
  origCX: number;
  origCY: number;
}

const PILL_H   = 2.2;
const FONT_SZ  = 1.05;
const DOT_R    = 1.1;
const DEL_W    = 2.8;  // width reserved for × button at right end of pill

export default function RoomBoxLayer({
  rooms,
  imageWidth,
  imageHeight,
  onRoomCenterChange,
  onRoomDelete,
}: Props) {
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const toSvgX = (px: number) => (px / imageWidth)  * 100;
  const toSvgY = (py: number) => (py / imageHeight) * 100;

  const handleCirclePointerDown = useCallback(
    (e: React.PointerEvent<SVGCircleElement>, room: Room) => {
      e.preventDefault();
      e.stopPropagation();
      (e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId);
      setDrag({
        roomId: room.id,
        startX: e.clientX,
        startY: e.clientY,
        origCX: room.centerX,
        origCY: room.centerY,
      });
    },
    []
  );

  const handleSvgPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!drag) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const scaleX = 100 / rect.width;
      const scaleY = 100 / rect.height;
      const dxPx = ((e.clientX - drag.startX) * scaleX / 100) * imageWidth;
      const dyPx = ((e.clientY - drag.startY) * scaleY / 100) * imageHeight;
      onRoomCenterChange(
        drag.roomId,
        Math.max(0, Math.min(imageWidth,  drag.origCX + dxPx)),
        Math.max(0, Math.min(imageHeight, drag.origCY + dyPx))
      );
    },
    [drag, imageWidth, imageHeight, onRoomCenterChange]
  );

  const handleSvgPointerUp = useCallback(() => setDrag(null), []);

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      overflow="hidden"
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: drag ? "auto" : "none" }}
      onPointerMove={handleSvgPointerMove}
      onPointerUp={handleSvgPointerUp}
    >
      <defs>
        <clipPath id="image-bounds">
          <rect x="0" y="0" width="100" height="100" />
        </clipPath>
      </defs>

      <g clipPath="url(#image-bounds)">
        {rooms.map((room, i) => {
          const color  = colourForIndex(i);
          const cx     = toSvgX(room.centerX);
          const cy     = toSvgY(room.centerY);
          const isHov  = hoveredId === room.id;

          // Pill sizing: label area + × zone
          const labelW = Math.min(room.label.length * 0.95 + 1.8, 24);
          const pillW  = labelW + DEL_W;

          // Pill position: above dot, flip below if near top
          const aboveY = cy - PILL_H - 1.2;
          const pillY  = aboveY < 0.5 ? cy + 1.2 : aboveY;
          const pillX  = Math.max(0.3, Math.min(99.7 - pillW, cx - pillW / 2));

          const connY1 = pillY > cy ? pillY : pillY + PILL_H;
          const connY2 = cy - (pillY > cy ? 0 : DOT_R + 0.2);

          // Divider x between label and × zone
          const divX = pillX + labelW;

          return (
            <g
              key={room.id}
              onPointerEnter={() => setHoveredId(room.id)}
              onPointerLeave={() => setHoveredId(null)}
            >
              {/* Connector line */}
              <line
                x1={cx} y1={connY1} x2={cx} y2={connY2}
                stroke={color} strokeWidth={0.2} strokeOpacity={0.5}
              />

              {/* Pill background */}
              <rect
                x={pillX} y={pillY} width={pillW} height={PILL_H}
                rx={1.1}
                fill={`rgba(2,4,9,0.78)`}
                stroke={color} strokeWidth={0.25} strokeOpacity={isHov ? 0.9 : 0.55}
                style={{ pointerEvents: "auto", cursor: "default" }}
              />

              {/* Label text */}
              <text
                x={pillX + labelW / 2} y={pillY + PILL_H / 2}
                textAnchor="middle" dominantBaseline="central"
                fill={color}
                fontSize={FONT_SZ} fontWeight={400}
                style={{
                  fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
                  letterSpacing: "0.04em",
                  pointerEvents: "none",
                }}
              >
                {room.label}
              </text>

              {/* Divider */}
              <line
                x1={divX} y1={pillY + 0.35}
                x2={divX} y2={pillY + PILL_H - 0.35}
                stroke={color} strokeWidth={0.2} strokeOpacity={0.35}
              />

              {/* × delete button */}
              <rect
                x={divX} y={pillY} width={DEL_W} height={PILL_H}
                rx={0} fill="transparent"
                style={{ pointerEvents: "auto", cursor: "pointer" }}
                onClick={(e) => { e.stopPropagation(); onRoomDelete(room.id); }}
              />
              <text
                x={divX + DEL_W / 2} y={pillY + PILL_H / 2}
                textAnchor="middle" dominantBaseline="central"
                fill={isHov ? "#f87171" : color}
                fontSize={1.4} fontWeight={700}
                style={{ pointerEvents: "none" }}
              >
                ×
              </text>

              {/* Centre dot — draggable */}
              <circle
                cx={cx} cy={cy}
                r={isHov ? DOT_R * 1.35 : DOT_R}
                fill={color} fillOpacity={0.95}
                stroke="rgba(255,255,255,0.75)" strokeWidth={0.35}
                style={{ cursor: "grab", pointerEvents: "auto" }}
                onPointerDown={(e) => handleCirclePointerDown(e, room)}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
