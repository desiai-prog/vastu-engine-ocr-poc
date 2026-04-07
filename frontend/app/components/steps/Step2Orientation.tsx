"use client";
import FloorPlanCanvas from "../canvas/FloorPlanCanvas";
import CompassOverlay from "../canvas/CompassOverlay";

interface Props {
  imageUrl: string;
  compassRotation: number;
  zoomLevel: number;
  isFlipped: boolean;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFlip: () => void;
}

export default function Step2Orientation({
  imageUrl,
  compassRotation,
  zoomLevel,
  isFlipped,
  onRotateLeft,
  onRotateRight,
  onZoomIn,
  onZoomOut,
  onFlip,
}: Props) {
  return (
    <div className="flex gap-6 h-full px-8 py-6 items-center">
      {/* Canvas + compass — centred, constrained to not overflow */}
      <div className="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
        {/*
          Give the canvas a square-ish max size so the compass ring is fully
          visible on all sides. The image uses object-fit:contain inside so it
          always fits without distortion regardless of its own aspect ratio.
          Padding adds space between the floor plan edges and the compass ring.
        */}
        <FloorPlanCanvas
          imageUrl={imageUrl}
          zoomLevel={zoomLevel}
          isFlipped={isFlipped}
          className="w-full"
          style={{
            maxHeight: "calc(100vh - 180px)",
            aspectRatio: "1 / 1",       // force square so compass stays circular
          }}
        >
          <CompassOverlay rotation={compassRotation} />
        </FloorPlanCanvas>
      </div>

      {/* Right controls */}
      <div className="flex flex-col gap-2 flex-shrink-0">
        <ControlBtn onClick={onRotateLeft} label="Left" title="Rotate compass −22.5°">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <path d="M3 8a5 5 0 109.9-1M8 3L5 6l3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </ControlBtn>
        <ControlBtn onClick={onRotateRight} label="Right" title="Rotate compass +22.5°">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4" style={{ transform: "scaleX(-1)" }}>
            <path d="M3 8a5 5 0 109.9-1M8 3L5 6l3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </ControlBtn>
        <div className="h-px w-full bg-white/10 my-1" />
        <ControlBtn onClick={onZoomIn} label="Zoom +" title="Zoom in">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M7 5v4M5 7h4M11 11l2.5 2.5" strokeLinecap="round" />
          </svg>
        </ControlBtn>
        <ControlBtn onClick={onZoomOut} label="Zoom −" title="Zoom out" disabled={zoomLevel <= 1}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M5 7h4M11 11l2.5 2.5" strokeLinecap="round" />
          </svg>
        </ControlBtn>
        <ControlBtn onClick={onFlip} label="Flip" title="Flip horizontally">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4">
            <path d="M8 2v12M5 5l-3 3 3 3M11 5l3 3-3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </ControlBtn>
      </div>
    </div>
  );
}

function ControlBtn({
  onClick,
  label,
  title,
  disabled,
  children,
}: {
  onClick: () => void;
  label: string;
  title?: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex flex-col items-center gap-1 w-16 py-3 rounded-xl border border-white/10 bg-white/3 hover:border-white/20 hover:bg-white/6 transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
    >
      {children}
      <span className="text-[9px] text-gray-500 tracking-widest uppercase" style={{ fontWeight: 300, letterSpacing: "0.12em" }}>
        {label}
      </span>
    </button>
  );
}
