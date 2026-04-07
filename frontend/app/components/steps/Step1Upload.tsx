"use client";
import { useRef, useState, useCallback, DragEvent } from "react";

interface Props {
  onUpload: (file: File) => void;
  isUploading: boolean;
  error: string | null;
  /** If already uploaded (e.g. navigated back), show the current image */
  currentImageUrl?: string | null;
  currentFilename?: string;
}

const ACCEPT = ["image/jpeg", "image/png", "application/pdf"];

export default function Step1Upload({
  onUpload,
  isUploading,
  error,
  currentImageUrl,
  currentFilename,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPT.includes(file.type) && !file.name.toLowerCase().endsWith(".pdf")) return;
      onUpload(file);
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  // If we already have an uploaded image (navigated back to this step), show it
  if (currentImageUrl && !isUploading) {
    return (
      <div className="flex flex-col h-full items-center justify-center gap-6 p-10">
        <div className="flex flex-col items-center gap-4 w-full max-w-md">
          {/* Thumbnail */}
          <div className="w-full rounded-xl overflow-hidden border border-white/10 bg-white/2">
            <img
              src={currentImageUrl}
              alt="Uploaded floor plan"
              className="w-full object-contain max-h-64"
            />
          </div>

          {/* Filename + success */}
          <div className="flex items-center gap-2 text-sm">
            <div className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0">
              <svg className="w-2.5 h-2.5 text-emerald-400" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M2 5l2.5 2.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-gray-300 truncate max-w-xs" style={{ fontWeight: 300 }}>
              {currentFilename ?? "Floor plan uploaded"}
            </span>
          </div>

          {/* Replace button */}
          <button
            onClick={() => inputRef.current?.click()}
            className="px-5 py-2 rounded-full border border-white/10 text-xs text-gray-400 hover:border-white/25 hover:text-white transition-all duration-200 tracking-widest uppercase"
            style={{ fontWeight: 300, letterSpacing: "0.15em" }}
          >
            Replace File
          </button>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center gap-6 p-10">
      {/* Upload zone */}
      <div
        className={`flex flex-col items-center gap-5 p-12 rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer w-full max-w-md ${
          dragOver
            ? "border-amber-500/60 bg-amber-500/6"
            : "border-white/12 bg-white/2 hover:border-white/22 hover:bg-white/4"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={() => setDragOver(false)}
        onClick={() => !isUploading && inputRef.current?.click()}
      >
        {isUploading ? (
          <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-amber-400 animate-spin" />
        ) : (
          <svg className="w-12 h-12 text-gray-500" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={1.2}>
            <path d="M24 34V18M17 24l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 36a10 10 0 01-2-19.5A12 12 0 0134 14a10 10 0 012 19.5" strokeLinecap="round" />
          </svg>
        )}

        <div className="text-center flex flex-col gap-1">
          <p className="text-base text-amber-400" style={{ fontWeight: 300 }}>
            {isUploading ? "Uploading…" : "Upload Your Floor Plan"}
          </p>
          <p className="text-xs text-gray-600">or drop a file here</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      <p className="text-[11px] text-gray-600 text-center" style={{ fontWeight: 300 }}>
        Supported formats: JPG, PNG, PDF (max 10 MB) · PDF uses first page only
      </p>

      {error && (
        <p className="text-xs text-red-400 text-center">{error}</p>
      )}
    </div>
  );
}
