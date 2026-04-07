"use client";
import { useState, useCallback } from "react";
import WizardLayout from "../components/WizardLayout";
import Step1Upload from "../components/steps/Step1Upload";
import Step2Orientation from "../components/steps/Step2Orientation";
import Step3CenterPoint from "../components/steps/Step3CenterPoint";
import Step4VerifyRooms from "../components/steps/Step4VerifyRooms";
import Step5Results from "../components/steps/Step5Results";
import { WizardState, INITIAL_WIZARD_STATE, Room, RoomZoneResult } from "../lib/types";
import { uploadFile } from "../lib/api";
import { getZone, getAngleDeg } from "../lib/vastuZones";

export default function AnalyzePage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [state, setState] = useState<WizardState>(INITIAL_WIZARD_STATE);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // ── Derived: which steps are "completed" ──
  const completedSteps = new Set<number>();
  if (state.imageUrl) completedSteps.add(1);
  if (state.imageUrl && step > 2) completedSteps.add(2);
  if (state.imageUrl && step > 3) completedSteps.add(3);
  if ((state.ocrStatus === "done" || state.ocrStatus === "failed") && step > 4) completedSteps.add(4);
  if (step === 5 && state.zoneResults) completedSteps.add(5);

  // ── Navigation ──
  const canGoBack = step > 1;
  const canGoNext = (() => {
    if (step === 1) return !!state.imageUrl;
    if (step === 2) return true;
    if (step === 3) return true;
    // Allow Next from step 4 if OCR finished, failed/skipped, or user has added rooms manually
    if (step === 4) return state.ocrStatus === "done" || state.ocrStatus === "failed" || state.rooms.length > 0;
    return false;
  })();

  const handleReset = useCallback(() => {
    setStep(1);
    setState(INITIAL_WIZARD_STATE);
    setUploadError(null);
  }, []);

  const handleBack = useCallback(() => {
    setStep((s) => Math.max(1, s - 1) as typeof step);
  }, []);

  const handleNext = useCallback(() => {
    if (step === 4) {
      const results: RoomZoneResult[] = state.rooms.map((room) => ({
        id: room.id,
        label: room.label,
        zone: getZone(room.centerX, room.centerY, state.centerX, state.centerY, state.compassRotation),
        angleDeg: getAngleDeg(room.centerX, room.centerY, state.centerX, state.centerY, state.compassRotation),
      }));
      setState((prev) => ({ ...prev, zoneResults: results }));
    }
    setStep((s) => Math.min(5, s + 1) as typeof step);
  }, [step, state]);

  // ── Step 1: upload ──
  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    setUploadError(null);
    try {
      const result = await uploadFile(file);
      setState((prev) => ({
        ...prev,
        imageUrl: result.image_url,
        imageFilename: result.filename,
        imageWidth: result.width,
        imageHeight: result.height,
        centerX: result.width / 2,
        centerY: result.height / 2,
        ocrStatus: "idle",
        ocrJobId: null,
        ocrError: null,
        rooms: [],
        zoneResults: null,
      }));
      setStep(2);
    } catch (e: unknown) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }, []);

  // ── Step 2: compass ──
  const handleRotateLeft = useCallback(() => {
    setState((prev) => ({ ...prev, compassRotation: prev.compassRotation + 22.5 }));
  }, []);
  const handleRotateRight = useCallback(() => {
    setState((prev) => ({ ...prev, compassRotation: prev.compassRotation - 22.5 }));
  }, []);
  const handleZoomIn = useCallback(() => {
    setState((prev) => ({ ...prev, zoomLevel: Math.min(3, prev.zoomLevel + 0.5) }));
  }, []);
  const handleZoomOut = useCallback(() => {
    setState((prev) => ({ ...prev, zoomLevel: Math.max(1, prev.zoomLevel - 0.5) }));
  }, []);
  const handleFlip = useCallback(() => {
    setState((prev) => ({ ...prev, isFlipped: !prev.isFlipped }));
  }, []);

  // ── Step 3: center point ──
  const handleCenterChange = useCallback((xFrac: number, yFrac: number) => {
    setState((prev) => ({
      ...prev,
      centerX: xFrac * prev.imageWidth,
      centerY: yFrac * prev.imageHeight,
    }));
  }, []);
  const handleImageLoad = useCallback((w: number, h: number) => {
    setState((prev) => ({
      ...prev,
      imageWidth: w,
      imageHeight: h,
      centerX: w / 2,
      centerY: h / 2,
    }));
  }, []);

  // ── Step 4: OCR / rooms ──
  const handleOcrStart = useCallback((jobId: string) => {
    setState((prev) => ({ ...prev, ocrJobId: jobId, ocrStatus: "loading" }));
  }, []);
  const handleOcrDone = useCallback((rooms: Room[]) => {
    setState((prev) => ({ ...prev, ocrStatus: "done", rooms }));
  }, []);
  const handleOcrError = useCallback((err: string) => {
    setState((prev) => ({ ...prev, ocrStatus: "failed", ocrError: err }));
  }, []);
  const handleRoomCenterChange = useCallback((id: string, cx: number, cy: number) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.id === id ? { ...r, centerX: cx, centerY: cy } : r)),
    }));
  }, []);
  const handleRoomDelete = useCallback((id: string) => {
    setState((prev) => ({ ...prev, rooms: prev.rooms.filter((r) => r.id !== id) }));
  }, []);
  const handleAddRoom = useCallback((label: string) => {
    const newRoom: Room = {
      id: `manual-${Date.now()}`,
      label,
      box: null,
      centerX: state.centerX,
      centerY: state.centerY,
    };
    setState((prev) => ({ ...prev, rooms: [...prev.rooms, newRoom] }));
  }, [state.centerX, state.centerY]);

  // ── Bottom bar notes ──
  const noteText: Record<number, string> = {
    1: "",
    2: "Note: Please be sure that your floor plan's directions are set as per our Calculator's directions!",
    3: "Note: Please verify the detected center point. If it's incorrect, drag it to the center of your home's floor plan.",
    4: "Note: Please verify the detected room label points.",
    5: "",
  };

  const nextLabel = step === 4 ? "Submit →" : "Next →";

  return (
    <WizardLayout
      currentStep={step}
      completedSteps={completedSteps}
      onBack={handleBack}
      onNext={handleNext}
      onReset={handleReset}
      canGoBack={canGoBack}
      canGoNext={canGoNext && step < 5}
      nextLabel={nextLabel}
      noteText={noteText[step]}
    >
      <div className="h-full">
        {step === 1 && (
          <Step1Upload
            onUpload={handleUpload}
            isUploading={isUploading}
            error={uploadError}
            currentImageUrl={state.imageUrl}
            currentFilename={state.imageFilename ?? undefined}
          />
        )}
        {step === 2 && state.imageUrl && (
          <Step2Orientation
            imageUrl={state.imageUrl}
            compassRotation={state.compassRotation}
            zoomLevel={state.zoomLevel}
            isFlipped={state.isFlipped}
            onRotateLeft={handleRotateLeft}
            onRotateRight={handleRotateRight}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onFlip={handleFlip}
          />
        )}
        {step === 3 && state.imageUrl && (
          <Step3CenterPoint
            imageUrl={state.imageUrl}
            centerXFrac={state.imageWidth > 0 ? state.centerX / state.imageWidth : 0.5}
            centerYFrac={state.imageHeight > 0 ? state.centerY / state.imageHeight : 0.5}
            onCenterChange={handleCenterChange}
            onImageLoad={handleImageLoad}
          />
        )}
        {step === 4 && state.imageUrl && (
          <Step4VerifyRooms
            imageUrl={state.imageUrl}
            imageWidth={state.imageWidth}
            imageHeight={state.imageHeight}
            centerX={state.centerX}
            centerY={state.centerY}
            compassRotation={state.compassRotation}
            ocrStatus={state.ocrStatus}
            ocrJobId={state.ocrJobId}
            ocrError={state.ocrError}
            rooms={state.rooms}
            onOcrStart={handleOcrStart}
            onOcrDone={handleOcrDone}
            onOcrError={handleOcrError}
            onRoomCenterChange={handleRoomCenterChange}
            onRoomDelete={handleRoomDelete}
            onAddRoom={handleAddRoom}
          />
        )}
        {step === 5 && state.zoneResults && state.imageUrl && (
          <Step5Results
            zoneResults={state.zoneResults}
            imageUrl={state.imageUrl}
            imageWidth={state.imageWidth}
            imageHeight={state.imageHeight}
            centerX={state.centerX}
            centerY={state.centerY}
            compassRotation={state.compassRotation}
            rooms={state.rooms}
          />
        )}
      </div>
    </WizardLayout>
  );
}
