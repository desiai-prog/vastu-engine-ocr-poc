"use client";

interface StepMeta {
  title: string;
  description: string;
}

const STEPS: StepMeta[] = [
  {
    title: "Upload Floor Plan",
    description: "Upload your floor plan image (JPG or PNG). Drag and drop or paste to get started.",
  },
  {
    title: "Set Orientation",
    description: "Rotate the compass dial to match your property's direction. Use the left or right buttons to turn it in 22.5° steps.",
  },
  {
    title: "Confirm Center Point",
    description: "Verify the building's center point (Brahmasthān). Adjust it if needed for correct energy mapping.",
  },
  {
    title: "Verify Room Labels",
    description: "Review the detected room points on your floor plan. Move points to the correct rooms, add points for missing rooms, or delete incorrect ones.",
  },
  {
    title: "Get Report",
    description: "Get an instant Vāstu summary based on core principles. See insights, imbalances, and recommendations for your home.",
  },
];

interface Props {
  currentStep: number;
  completedSteps: Set<number>;
}

export default function StepSidebar({ currentStep, completedSteps }: Props) {
  return (
    <aside className="w-72 flex-shrink-0 border-r border-white/8 flex flex-col gap-1 py-8 px-5 overflow-y-auto">
      {/* Header */}
      <div className="mb-6 px-1">
        <p className="text-[10px] tracking-[0.35em] text-gray-600 uppercase mb-1" style={{ fontWeight: 300 }}>
          Vāstu Shastra
        </p>
        <h1 className="text-white leading-snug" style={{ fontWeight: 200, fontSize: "1.15rem", letterSpacing: "0.02em" }}>
          Generate Home&apos;s<br />Vāstu Report
        </h1>
      </div>

      {/* Steps */}
      <div className="flex flex-col gap-0.5">
        {STEPS.map((step, i) => {
          const num = i + 1;
          const isActive = num === currentStep;
          const isDone = completedSteps.has(num);
          const isFuture = !isActive && !isDone;

          return (
            <div
              key={num}
              className={`flex gap-3 rounded-lg px-3 py-3 transition-all duration-200 ${
                isActive ? "bg-white/4" : "bg-transparent"
              }`}
            >
              {/* Icon */}
              <div className="flex-shrink-0 mt-0.5">
                {isDone ? (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center bg-emerald-500/20 border border-emerald-500/40">
                    <svg className="w-3 h-3 text-emerald-400" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                ) : isActive ? (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center border border-amber-500/60 bg-amber-500/15">
                    <span className="text-[10px] text-amber-400" style={{ fontWeight: 500 }}>{num}</span>
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center border border-white/10">
                    <span className="text-[10px] text-gray-600" style={{ fontWeight: 400 }}>{num}</span>
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="flex flex-col gap-0.5 min-w-0">
                <p
                  className={`text-xs leading-tight ${
                    isActive ? "text-white" : isDone ? "text-gray-400" : "text-gray-600"
                  }`}
                  style={{ fontWeight: isActive ? 400 : 300 }}
                >
                  {step.title}
                  {isDone && (
                    <span className="ml-1.5 text-[9px] text-emerald-500 tracking-widest uppercase" style={{ fontWeight: 400 }}>
                      ✓
                    </span>
                  )}
                </p>
                {isActive && (
                  <p className="text-[11px] text-gray-500 leading-relaxed" style={{ fontWeight: 300 }}>
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
