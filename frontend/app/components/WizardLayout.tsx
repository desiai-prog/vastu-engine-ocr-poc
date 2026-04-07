"use client";
import StepSidebar from "./StepSidebar";
import Navbar from "./Navbar";

interface Props {
  currentStep: number;
  completedSteps: Set<number>;
  onBack: () => void;
  onNext: () => void;
  onReset: () => void;
  canGoBack: boolean;
  canGoNext: boolean;
  nextLabel?: string;
  noteText?: string;
  children: React.ReactNode;
}

export default function WizardLayout({
  currentStep,
  completedSteps,
  onBack,
  onNext,
  onReset,
  canGoBack,
  canGoNext,
  nextLabel = "Next →",
  noteText,
  children,
}: Props) {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020409]">
      <Navbar onReset={onReset} />
      {/* Below navbar */}
      <div className="flex flex-1 min-h-0 pt-[57px]">
      {/* Left sidebar */}
      <StepSidebar currentStep={currentStep} completedSteps={completedSteps} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>

        {/* Bottom bar */}
        <div className="flex-shrink-0 border-t border-white/8 px-8 py-4 flex items-center justify-between gap-4 bg-[#020409]">
          {/* Note text */}
          <p className="text-[11px] text-gray-600 flex-1" style={{ fontWeight: 300 }}>
            {noteText ?? ""}
          </p>

          {/* Navigation buttons */}
          <div className="flex items-center gap-3">
            {canGoBack && (
              <button
                onClick={onBack}
                className="px-6 py-2 rounded-full border border-white/10 text-xs text-gray-400 hover:border-white/25 hover:text-white transition-all duration-200 tracking-widest uppercase"
                style={{ fontWeight: 300, letterSpacing: "0.15em" }}
              >
                Back
              </button>
            )}
            <button
              onClick={onNext}
              disabled={!canGoNext}
              className="px-7 py-2 rounded-full border text-xs tracking-widest uppercase transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.98]"
              style={{
                fontWeight: 400,
                letterSpacing: "0.15em",
                borderColor: canGoNext ? "rgba(251,191,36,0.5)" : "rgba(255,255,255,0.1)",
                color: canGoNext ? "#fbbf24" : "#6b7280",
                background: canGoNext ? "rgba(251,191,36,0.08)" : "transparent",
              }}
            >
              {nextLabel}
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
