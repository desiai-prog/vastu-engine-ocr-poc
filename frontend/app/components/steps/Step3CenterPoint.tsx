"use client";
import { useRef } from "react";
import CenterPointMarker from "../canvas/CenterPointMarker";

interface Props {
  imageUrl: string;
  centerXFrac: number;
  centerYFrac: number;
  onCenterChange: (xFrac: number, yFrac: number) => void;
  onImageLoad: (w: number, h: number) => void;
}

/**
 * Step 3 — Confirm Center Point.
 *
 * The floor plan is displayed contained within the available space.
 * An orange crosshair dot sits at the center point and can be dragged.
 * We manage the image container ref here (not inside FloorPlanCanvas) so
 * the marker always calculates drag coords against the correct element.
 */
export default function Step3CenterPoint({
  imageUrl,
  centerXFrac,
  centerYFrac,
  onCenterChange,
  onImageLoad,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex h-full items-center justify-center p-6 overflow-hidden">
      {/*
        Constrain to viewport so the full floor plan is always visible.
        The image uses object-fit:contain inside, so it never distorts.
      */}
      <div
        ref={containerRef}
        className="relative rounded-xl border border-white/8 bg-white/2 overflow-hidden"
        style={{
          maxWidth: "100%",
          maxHeight: "calc(100vh - 180px)",
          width: "100%",
          height: "calc(100vh - 180px)",
        }}
      >
        <img
          src={imageUrl}
          alt="Floor plan"
          className="w-full h-full object-contain block"
          draggable={false}
          onLoad={(e) => onImageLoad(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
        />

        {/* Center point marker — pointer events handled directly on the container */}
        <CenterPointMarker
          xFrac={centerXFrac}
          yFrac={centerYFrac}
          containerRef={containerRef}
          onChange={onCenterChange}
        />
      </div>
    </div>
  );
}
