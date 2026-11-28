"use client";

export function SignalFeed({ initialSignals = [] }: { initialSignals: any[] }) {
  return (
    <div className="space-y-3">
      {initialSignals.map((sig, i) => (
        <div key={i} className="border border-slate-900 bg-slate-900/30 backdrop-blur-md p-4 rounded-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${sig.mode === "SCALP" ? "bg-cyan-500/20 text-cyan-400" : "bg-amber-500/20 text-amber-400"}`}>{sig.mode}</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-base text-slate-100">{sig.symbol}</span>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${sig.action === "BUY" ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>{sig.action}</span>
              </div>
              <div className="text-xxs text-slate-500 font-medium">Entry: {sig.entry.toFixed(2)}</div>
            </div>
          </div>
          <div className="text-right font-mono text-sm font-bold text-emerald-400">{sig.confidence}% <span className="text-xxs text-slate-500 font-sans font-medium uppercase">Conf</span></div>
        </div>
      ))}
    </div>
  );
}
