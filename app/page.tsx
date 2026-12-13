import React from 'react';
import Link from 'next/link';

export default function LandingPageHero() {
  return (
    <>
      <main className="min-h-screen bg-[var(--bg-base)] text-slate-100 flex flex-col items-center justify-center relative overflow-hidden px-6">
        {/* Subtle ambient depth — single layer, tinted to the world */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[380px] h-[380px] bg-cyan-500/3 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl text-center z-10 space-y-8">
          {/* Status badge — real, not decorative */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-950/30 text-cyan-400 text-xs font-medium tracking-wide backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
            </span>
            AEGIS SCALP V2 • Live on MT5
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter text-balance bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent leading-[1.05]">
            Reclaim Your Edge With <br />
            <span className="bg-gradient-to-r from-cyan-400 via-cyan-300 to-indigo-400 bg-clip-text">Automated Quant Intelligence</span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            A hardware-locked, high-frequency scalping engine. XGBoost-tuned. Zero cloud dependency. Deploy in 60 seconds.
          </p>

          {/* Primary actions — one loud, two quiet */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-4">
            <Link
              href="/dashboard"
              className="relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold text-base rounded-xl shadow-[0_4px_14px_-4px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              Enter Operations Portal
            </Link>

            <Link
              href="/pricing"
              className="px-6 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-slate-200 font-bold text-base rounded-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              View Pricing Tiers
            </Link>
            <Link
              href="/about"
              className="px-6 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-slate-200 font-bold text-base rounded-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              About
            </Link>
            <a
              href="https://drive.google.com/file/d/1fps5EwvKmqFHLj1Jd-6krTA_Qq3Oqg9r/view?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 hover:border-cyan-500/50 bg-cyan-500/5 hover:bg-cyan-500/10 px-6 py-3.5 text-sm font-semibold text-cyan-300 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
              </svg>
              <span className="hidden sm:inline">Download AEGIS.exe</span>
            </a>
          </div>
        </div>
      </main>

      <footer className="w-full py-10 px-6 border-t border-slate-800/50 bg-slate-950/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Navigation</h3>
              <ul className="space-y-2">
                <li><Link href="/about" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">About</Link></li>
                <li><Link href="/pricing" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">Pricing</Link></li>
                <li><Link href="/dashboard" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">Operations Portal</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Legal</h3>
              <ul className="space-y-2">
                <li><Link href="/terms" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">Terms of Service</Link></li>
                <li><Link href="/privacy" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">Privacy Policy</Link></li>
                <li><Link href="/eula" className="text-xs text-slate-400 hover:text-cyan-400 transition-colors">EULA</Link></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Contact</h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><a href="mailto:gabriel.etok14@gmail.com" className="hover:text-cyan-400 transition-colors">gabriel.etok14@gmail.com</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-800/50 text-center text-xs text-slate-500">
            © 2026 AEGIS AI Trader. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}

