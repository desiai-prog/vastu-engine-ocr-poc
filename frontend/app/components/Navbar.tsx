"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface Props {
  onReset?: () => void;
}

export default function Navbar({ onReset }: Props) {
  const pathname = usePathname();
  const isAnalyze = pathname.startsWith("/analyze");

  return (
    <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-8 py-4 border-b border-white/5 bg-[#020409]/80 backdrop-blur-md">
      <Link
        href="/"
        className="text-white hover:text-gray-300 transition-colors"
        style={{ fontWeight: 200, fontSize: "1rem", letterSpacing: "0.15em" }}
      >
        VĀSTU
      </Link>

      <div className="flex items-center gap-4">
        {isAnalyze && onReset && (
          <button
            onClick={onReset}
            className="text-xs tracking-widest uppercase text-gray-500 hover:text-white transition-colors"
            style={{ fontWeight: 300, letterSpacing: "0.18em" }}
          >
            Analyse
          </button>
        )}
        {!isAnalyze && (
          <Link
            href="/analyze"
            className="text-xs tracking-widest uppercase text-gray-500 hover:text-gray-200 transition-colors"
            style={{ fontWeight: 300, letterSpacing: "0.18em" }}
          >
            Analyse
          </Link>
        )}
        <Link
          href="/history"
          className={`text-xs tracking-widest uppercase transition-colors ${
            pathname.startsWith("/history") ? "text-white" : "text-gray-500 hover:text-gray-200"
          }`}
          style={{ fontWeight: 300, letterSpacing: "0.18em" }}
        >
          History
        </Link>
      </div>
    </nav>
  );
}
