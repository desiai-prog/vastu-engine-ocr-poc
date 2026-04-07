export default function Spinner({ label = "Processing…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-10 h-10 rounded-full border-2 border-white/10 border-t-amber-400 animate-spin" />
      <p className="text-xs text-gray-500 tracking-widest uppercase" style={{ fontWeight: 300, letterSpacing: "0.2em" }}>
        {label}
      </p>
    </div>
  );
}
