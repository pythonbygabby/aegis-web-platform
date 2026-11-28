import React from 'react';
import Link from 'next/link'; // Native routing tag dependency

export default function LandingPageHero() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center relative overflow-hidden px-6">
      {/* Background Ambient Glowing Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container Hero Typography */}
      <div className="max-w-4xl text-center z-10 space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-400 text-xs font-medium tracking-wide backdrop-blur-md">
          ⚡ SYSTEM INITIALISED: AEGIS SCALP V2 LIVE
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent leading-tight">
          Reclaim Your Edge With <br />
          <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text">Automated Quant Intelligence</span>
        </h1>
        
        <p className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto leading-relaxed">
          A high-frequency algorithmic scalping engine built directly onto hardware-locked security layers. Secure access in under 60 seconds.
        </p>

        {/* Dynamic Navigation Row Links */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-6">
          <Link 
            href="/dashboard" 
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold text-base rounded-xl shadow-lg shadow-cyan-500/20 transform transition active:scale-98"
          >
            Enter Operations Portal
          </Link>
          
          <Link 
            href="/pricing" 
            className="px-6 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-base rounded-xl transition"
          >
            View Pricing Tiers
          </Link>
        </div>
      </div>
    </main>
  );
}
