"use client";
import { useRef, useCallback, RefObject } from "react";

interface Props {
  /** Centre position as fractions of the container (0–1) */
  xFrac: number;
  yFrac: number;
  /** Ref to the containing element used to compute drag coordinates */
  containerRef: RefObject<HTMLDivElement | null>;
  onChange: (xFrac: number, yFrac: number) => void;
}

export default function CenterPointMarker({ xFrac, yFrac, containerRef, onChange }: Props) {
  const dragging = useRef(false);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    dragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging.current) return;
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const xFracNew = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const yFracNew = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      onChange(xFracNew, yFracNew);
    },
    [containerRef, onChange]
  );

  const handlePointerUp = useCallback(() => {
    dragging.current = false;
  }, []);

  return (
    <div
      className="absolute"
      style={{
        left: `${xFrac * 100}%`,
        top: `${yFrac * 100}%`,
        transform: "translate(-50%, -50%)",
        pointerEvents: "auto",
        cursor: "grab",
        zIndex: 10,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <svg width="48" height="48" viewBox="0 0 48 48" style={{ overflow: "visible" }}>
        {/* Crosshair lines */}
        <line x1="-20" y1="24" x2="68" y2="24" stroke="rgba(251,146,60,0.7)" strokeWidth="1.2" />
        <line x1="24" y1="-20" x2="24" y2="68" stroke="rgba(251,146,60,0.7)" strokeWidth="1.2" />
        {/* Outer ring */}
        <circle cx="24" cy="24" r="10" fill="rgba(251,146,60,0.15)" stroke="#fb923c" strokeWidth="1.5" />
        {/* Centre dot */}
        <circle cx="24" cy="24" r="3.5" fill="#fb923c" />
      </svg>
    </div>
  );
}
