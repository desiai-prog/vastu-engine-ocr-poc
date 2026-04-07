"use client";
import { useEffect, useRef, useState } from "react";
import FloorPlanCanvas from "../canvas/FloorPlanCanvas";
import RoomBoxLayer from "../canvas/RoomBoxLayer";
import RoomDropdown from "../ui/RoomDropdown";
import Spinner from "../Spinner";
import { Room, WizardState } from "../../lib/types";
import { startOCR, pollOCR } from "../../lib/api";
import { getZone, ZONE_COLOURS } from "../../lib/vastuZones";

interface Props {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  centerX: number;
  centerY: number;
  compassRotation: number;
  ocrStatus: WizardState["ocrStatus"];
  ocrJobId: string | null;
  ocrError: string | null;
  rooms: Room[];
  onOcrStart: (jobId: string) => void;
  onOcrDone: (rooms: Room[]) => void;
  onOcrError: (err: string) => void;
  onRoomCenterChange: (id: string, cx: number, cy: number) => void;
  onRoomDelete: (id: string) => void;
  onAddRoom: (label: string) => void;
}

export default function Step4VerifyRooms({
  imageUrl,
  imageWidth,
  imageHeight,
  centerX,
  centerY,
  compassRotation,
  ocrStatus,
  ocrJobId,
  ocrError,
  rooms,
  onOcrStart,
  onOcrDone,
  onOcrError,
  onRoomCenterChange,
  onRoomDelete,
  onAddRoom,
}: Props) {
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(false);
  const [elapsed, setElapsed] = useState(0);

  // Kick off OCR once when the step first mounts (if not already done)
  useEffect(() => {
    if (startedRef.current || ocrStatus === "done" || ocrStatus === "failed") return;
    startedRef.current = true;
    // Elapsed-seconds counter for the loading UI
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);

    (async () => {
      try {
        const jobId = await startOCR(imageUrl);
        onOcrStart(jobId);

        // Poll every 1.5 s, timeout at 90 s
        pollRef.current = setInterval(async () => {
          try {
            const result = await pollOCR(jobId);
            if (result.status === "done") {
              clearInterval(pollRef.current!);
              clearTimeout(timeoutRef.current!);
              const mapped: Room[] = (result.rooms ?? []).map((r, i) => ({
                id: `ocr-${i}-${Date.now()}`,
                label: r.label,
                box: r.box,
                centerX: r.center_x,
                centerY: r.center_y,
              }));
              onOcrDone(mapped);
            } else if (result.status === "failed") {
              clearInterval(pollRef.current!);
              clearTimeout(timeoutRef.current!);
              onOcrError(result.error ?? "OCR failed");
            }
          } catch (e) {
            // ignore transient poll errors
          }
        }, 2000);

        // 5-minute timeout — complex floor plans with many annotations take 2–3 min on CPU
        timeoutRef.current = setTimeout(() => {
          clearInterval(pollRef.current!);
          onOcrError("OCR timed out after 5 minutes.");
        }, 300_000);
      } catch (e: unknown) {
        onOcrError(e instanceof Error ? e.message : "Failed to start OCR");
      }
    })();

    return () => {
      if (pollRef.current !== null) clearInterval(pollRef.current);
      if (timeoutRef.current !== null) clearTimeout(timeoutRef.current);
      if (timerRef.current !== null) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Loading state
  if (ocrStatus === "idle" || ocrStatus === "loading") {
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    const elapsedStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    const showSkip = elapsed >= 15;
    return (
      <div className="flex flex-col h-full items-center justify-center gap-6">
        <Spinner label="Detecting room labels…" />
        <div className="flex flex-col items-center gap-3 text-center max-w-sm">
          <p className="text-xs text-gray-500 font-mono">{elapsedStr}</p>
          <p className="text-xs text-gray-600" style={{ fontWeight: 300 }}>
            PaddleOCR is scanning your floor plan.
            Dense plans with many annotations can take <span className="text-gray-400">several minutes</span>.
          </p>
          {showSkip && (
            <button
              onClick={() => onOcrError("Skipped — add rooms manually.")}
              className="mt-2 px-5 py-2 rounded-full border border-white/15 text-xs text-gray-400 hover:border-white/30 hover:text-white transition-all duration-200 tracking-widest uppercase"
              style={{ fontWeight: 300, letterSpacing: "0.15em" }}
            >
              Skip → Add Manually
            </button>
          )}
        </div>
      </div>
    );
  }

  if (ocrStatus === "failed") {
    return (
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-end px-6 pt-5 pb-3">
          <RoomDropdown onSelect={onAddRoom} />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-8">
          <div className="w-10 h-10 rounded-full border border-red-500/30 bg-red-500/10 flex items-center justify-center">
            <svg className="w-5 h-5 text-red-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <circle cx="10" cy="10" r="8" />
              <path d="M10 6v5M10 14h.01" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-sm text-red-400 text-center">{ocrError ?? "OCR failed"}</p>
          <p className="text-xs text-gray-600 text-center" style={{ fontWeight: 300 }}>
            You can still add rooms manually using the dropdown above.
          </p>
        </div>
      </div>
    );
  }

  // Done — show floor plan with boxes + live zone sidebar
  return (
    <div className="flex h-full overflow-hidden">

      {/* Left sidebar: live zone assignments */}
      <div className="w-56 flex-shrink-0 flex flex-col border-r border-white/6 overflow-hidden">
        <div className="px-4 pt-5 pb-3 flex items-center justify-between border-b border-white/6">
          <p className="text-[10px] text-gray-500 tracking-[0.3em] uppercase" style={{ fontWeight: 300 }}>
            Zones
          </p>
          <RoomDropdown onSelect={onAddRoom} />
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {rooms.length === 0 ? (
            <p className="px-4 py-3 text-[11px] text-gray-600" style={{ fontWeight: 300 }}>
              No rooms detected yet.
            </p>
          ) : (
            rooms.map((room) => {
              const zone = getZone(room.centerX, room.centerY, centerX, centerY, compassRotation);
              const colour = ZONE_COLOURS[zone];
              const atCenter = Math.abs(room.centerX - centerX) < 2 && Math.abs(room.centerY - centerY) < 2;
              return (
                <div
                  key={room.id}
                  className="flex items-center gap-2.5 px-4 py-2 hover:bg-white/3 transition-colors"
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: colour }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] text-gray-300 truncate" style={{ fontWeight: 400 }}>
                      {room.label}
                    </p>
                    <p className="text-[10px] truncate" style={{ color: atCenter ? "#9ca3af" : colour, fontWeight: 300 }}>
                      {atCenter ? "drag to position" : zone}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right: floor plan canvas */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 px-6 py-6 flex items-center justify-center overflow-hidden">
          <div
            className="relative rounded-xl border border-white/8 bg-white/2 overflow-hidden"
            style={{
              aspectRatio: imageWidth > 0 && imageHeight > 0 ? `${imageWidth}/${imageHeight}` : "1/1",
              maxHeight: "calc(100vh - 180px)",
              maxWidth: "100%",
              height: "calc(100vh - 180px)",
            }}
          >
            <img
              src={imageUrl}
              alt="Floor plan"
              className="absolute inset-0 w-full h-full"
              style={{ objectFit: "fill" }}
              draggable={false}
            />
            <RoomBoxLayer
              rooms={rooms}
              imageWidth={imageWidth}
              imageHeight={imageHeight}
              onRoomCenterChange={onRoomCenterChange}
              onRoomDelete={onRoomDelete}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
