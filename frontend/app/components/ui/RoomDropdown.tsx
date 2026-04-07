"use client";
import { useState, useRef, useEffect } from "react";
import { ROOM_CATEGORIES } from "../../lib/roomCategories";

interface Props {
  onSelect: (roomName: string) => void;
}

export default function RoomDropdown({ onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 text-xs text-gray-300 hover:border-white/30 hover:text-white transition-all duration-200 bg-white/4"
        style={{ fontWeight: 300, letterSpacing: "0.1em" }}
      >
        <svg className="w-3.5 h-3.5 text-amber-400" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M7 2v10M2 7h10" strokeLinecap="round" />
        </svg>
        Add Missing Room Label
        <svg
          className={`w-3 h-3 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2}
        >
          <path d="M3 5l3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-white/10 bg-[#0d111a] shadow-2xl overflow-hidden z-50">
          <div className="overflow-y-auto max-h-72">
            {ROOM_CATEGORIES.map((cat) => (
              <div key={cat.group}>
                <div className="px-3 py-1.5 text-[10px] text-gray-600 tracking-widest uppercase border-b border-white/5" style={{ fontWeight: 500 }}>
                  {cat.group}
                </div>
                {cat.rooms.map((room) => (
                  <button
                    key={room}
                    className="w-full text-left px-3 py-2 text-xs text-gray-400 hover:bg-white/5 hover:text-gray-200 transition-colors"
                    style={{ fontWeight: 300 }}
                    onClick={() => {
                      onSelect(room);
                      setOpen(false);
                    }}
                  >
                    {room}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
