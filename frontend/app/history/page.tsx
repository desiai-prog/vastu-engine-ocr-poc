"use client";
import Navbar from "../components/Navbar";
import Link from "next/link";

export default function HistoryPage() {
  return (
    <div className="min-h-screen bg-[#020409]">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 pt-28 pb-20 flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <p className="text-[10px] text-gray-600 tracking-[0.35em] uppercase" style={{ fontWeight: 300 }}>
            Vāstu Shastra
          </p>
          <h2 className="text-3xl text-white" style={{ fontWeight: 200 }}>
            History
          </h2>
          <p className="text-sm text-gray-500" style={{ fontWeight: 300 }}>
            Past analyses will appear here.
          </p>
        </div>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center gap-6 py-24 rounded-xl border border-white/8 bg-white/2">
          <div className="w-12 h-12 rounded-xl border border-white/10 bg-white/3 flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2}>
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" strokeLinecap="round" />
              <rect x="9" y="3" width="6" height="4" rx="1" strokeLinecap="round" />
              <path d="M9 12h6M9 16h4" strokeLinecap="round" />
            </svg>
          </div>
          <div className="text-center flex flex-col gap-1">
            <p className="text-sm text-gray-400" style={{ fontWeight: 300 }}>No analyses yet</p>
            <p className="text-xs text-gray-600" style={{ fontWeight: 300 }}>
              Complete a Vāstu analysis to see it here.
            </p>
          </div>
          <Link
            href="/analyze"
            className="px-7 py-2 rounded-full border border-amber-500/40 text-amber-400 text-xs tracking-widest uppercase hover:bg-amber-500/8 transition-all duration-200"
            style={{ fontWeight: 300, letterSpacing: "0.15em" }}
          >
            Start Analysis
          </Link>
        </div>
      </main>
    </div>
  );
}
