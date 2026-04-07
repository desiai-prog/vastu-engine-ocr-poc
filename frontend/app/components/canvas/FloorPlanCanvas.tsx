"use client";
import { useRef, useCallback } from "react";

interface Props {
  imageUrl: string;
  zoomLevel?: number;
  isFlipped?: boolean;
  onImageLoad?: (naturalWidth: number, naturalHeight: number) => void;
  children?: React.ReactNode;
  /** Extra class names on the outer wrapper */
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Shared floor-plan image canvas.
 * Renders the image scaled to fit the container, with optional zoom and flip.
 * Children are rendered as absolute overlays on top of the image.
 */
export default function FloorPlanCanvas({
  imageUrl,
  zoomLevel = 1,
  isFlipped = false,
  onImageLoad,
  children,
  className = "",
  style,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      onImageLoad?.(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight);
    },
    [onImageLoad]
  );

  const transform = [
    `scale(${zoomLevel})`,
    isFlipped ? "scaleX(-1)" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-xl border border-white/8 bg-white/2 ${className}`}
      style={{ userSelect: "none", ...style }}
    >
      {/* The floor plan image */}
      <img
        src={imageUrl}
        alt="Floor plan"
        className="block w-full h-full object-contain"
        style={{
          transform,
          transformOrigin: "center center",
          transition: "transform 0.2s ease",
          maxHeight: "100%",
        }}
        onLoad={handleLoad}
        draggable={false}
      />

      {/* Overlay children (compass, markers, boxes…) */}
      <div className="absolute inset-0 pointer-events-none" style={{ pointerEvents: "none" }}>
        {children}
      </div>
    </div>
  );
}
