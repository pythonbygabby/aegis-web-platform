"use client";

import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <main className="min-h-screen bg-[var(--bg-base)] text-slate-100 p-4 sm:p-6 md:p-12 relative overflow-hidden">
        {/* "← Home" Link at Top-Left */}
        <Link href="/" className="fixed top-6 left-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 text-xs font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span className="hidden sm:inline">Home</span>
        </Link>

        {/* Single ambient glow — tinted to product world */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[380px] h-[380px] bg-cyan-500/3 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto space-y-14 z-10 relative">
          {/* Hero Section */}
          <header className="text-center space-y-6">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-balance bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent leading-[1.05]">
              About AEGIS AI Trader
            </h1>
            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
              A non-custodial, hardware-locked algorithmic trading engine. Local execution. Zero cloud dependency. Institutional-grade risk guards.
            </p>
          </header>

          {/* Core Architecture Section */}
          <section className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400" aria-hidden="true">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="3" width="20" height="14" rx="2" />
                  <path d="M8 21h8M12 17v4" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Core Architecture</h2>
            </div>
            <p className="text-slate-400 leading-relaxed">
              AEGIS runs as a local Windows desktop application (<code className="font-mono text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">AEGIS.exe</code>) that connects directly to your MetaTrader 5 terminal. No cloud middleware. No broker password exposure. Your API credentials never leave your machine.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Non-Custodial Execution</h3>
                <p className="text-sm text-slate-400">Orders route from your MT5 terminal to your broker. AEGIS never holds funds, never sees broker passwords.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Hardware-Locked Encryption</h3>
                <p className="text-sm text-slate-400">License keys and credentials encrypted via AES-256 + Windows DPAPI, bound to your device. Useless if copied.</p>
              </div>
            </div>
          </section>

          {/* Dual-Engine AI Execution */}
          <section className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400" aria-hidden="true">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Dual-Engine AI Execution</h2>
            </div>

            {/* SCALP Engine */}
            <article className="p-5 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold tracking-wider uppercase">SCALP Engine</span>
              </div>
              <p className="text-slate-400 leading-relaxed">High-frequency momentum &amp; volatility-adjusted setups. Designed for tight spreads, fast fills, and compounding micro-edges across major Forex pairs and Gold.</p>
              <ul className="grid sm:grid-cols-3 gap-3 text-sm text-slate-300 space-y-2">
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-emerald-400 shrink-0">▸</span> 0.6R Break-Even lock — secure principal fast</li>
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-emerald-400 shrink-0">▸</span> 1.0R+ dynamic Trailing Stop — let winners run</li>
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-emerald-400 shrink-0">▸</span> Partial Take-Profit scaling — lock gains in tranches</li>
              </ul>
            </article>

            {/* SWING Engine */}
            <article className="p-5 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold tracking-wider uppercase">SWING Engine</span>
              </div>
              <p className="text-slate-400 leading-relaxed">Multi-timeframe structure &amp; trend-continuation execution. Holds positions across sessions, captures larger moves with wider stops and higher R-multiples.</p>
              <ul className="grid sm:grid-cols-3 gap-3 text-sm text-slate-300 space-y-2">
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-amber-400 shrink-0">▸</span> 0.8R Break-Even lock — wider buffer for swing holds</li>
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-amber-400 shrink-0">▸</span> Automated Sunday XGBoost hyperparameter tuning</li>
                <li className="flex items-center gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-900/50"><span className="text-amber-400 shrink-0">▸</span> Multi-timeframe confluence (H4/D1 structure + M15 entry)</li>
              </ul>
            </article>

            {/* NVIDIA NIM Conviction Gate */}
            <article className="p-5 rounded-xl border border-indigo-500/30 bg-indigo-500/5 backdrop-blur-md space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold tracking-wider uppercase">NVIDIA NIM Conviction Gate</span>
              </div>
              <p className="text-slate-400 leading-relaxed">Real-time macro &amp; structural reasoning filter. Before capital is committed, every setup passes through an LLM reasoning layer that evaluates news sentiment, session context, and structural alignment. Low-conviction setups are rejected automatically.</p>
            </article>
          </section>

          {/* Institutional Risk & Fail-Closed Safety Guards */}
          <section className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400" aria-hidden="true">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22v-4M12 18v-4M12 14v-4M12 10v-4M12 6v-4" />
                  <rect x="2" y="2" width="20" height="20" rx="2" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Institutional Risk &amp; Fail-Closed Safety Guards</h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Dynamic Lot Sizing</h3>
                <p className="text-sm text-slate-400">Multi-currency <code className="font-mono text-cyan-300 bg-slate-900 px-1 py-0.5 rounded">trade_tick_value</code> calibration across USD, NGN, EUR, GBP accounts. Position size adapts to account currency automatically.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">High-Impact News Blackout</h3>
                <p className="text-sm text-slate-400">Automated calendar integration. Trading pauses before/after CPI, NFP, FOMC, central bank decisions. Configurable blackout windows per event tier.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Holiday &amp; Session Filters</h3>
                <p className="text-sm text-slate-400">US/UK holiday detection freezes new entries. Session filters (Asian/London/NY) prevent low-liquidity execution. Per-symbol Max Spread / Max Slippage caps.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Fail-Closed Design</h3>
                <p className="text-sm text-slate-400">Any filter failure, API timeout, or data anomaly defaults to <strong className="text-rose-400">NO TRADE</strong>. Capital preservation over opportunity capture.</p>
              </div>
            </div>
          </section>

          {/* Mobile Operations Vault */}
          <section className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400" aria-hidden="true">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="2" width="14" height="20" rx="2" />
                  <path d="M12 18h.01" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Mobile Operations Vault (<code className="font-mono text-cyan-300 bg-slate-950 px-1.5 py-0.5 rounded">/dashboard</code>)</h2>
            </div>
            <p className="text-slate-400 leading-relaxed">Monitor and control your engine from any phone. Real-time telemetry. One-tap emergency halt.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Live Equity Telemetry</h3>
                <p className="text-sm text-slate-400">Real-time equity curve, drawdown, P&amp;L, open positions. Updates every 800ms.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">AI Scan Diagnostics</h3>
                <p className="text-sm text-slate-400">View active signals, conviction scores, and NIM gate decisions in real time.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Remote Symbol/Mode Switch</h3>
                <p className="text-sm text-slate-400">Toggle SCALP/SWING/BOTH. Add/remove pairs from your phone. Changes propagate instantly.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-800/50 bg-slate-950/50 space-y-2">
                <h3 className="font-semibold text-slate-200">Emergency Halt</h3>
                <p className="text-sm text-slate-400">One-tap <code className="font-mono text-rose-300 bg-slate-900 px-1 py-0.5 rounded">STOP BOT</code> kills all engines, flattens exposure, secures account.</p>
              </div>
            </div>
          </section>

          {/* Bottom CTA Section */}
          <section className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md text-center space-y-4 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <h2 className="text-2xl font-bold tracking-tight">Ready to Deploy?</h2>
            <p className="text-slate-400 max-w-xl mx-auto">Choose your tier, download the engine, connect your MT5. Live in under 60 seconds.</p>
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-4">
              <Link
                href="/pricing"
                className="relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-bold text-base rounded-xl shadow-[0_4px_14px_-4px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              >
                View Pricing Tiers
              </Link>
              <a
                href="https://drive.google.com/file/d/1fps5EwvKmqFHLj1Jd-6krTA_Qq3Oqg9r/view"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 hover:border-cyan-500/50 bg-cyan-500/5 hover:bg-cyan-500/10 px-6 py-4 text-base font-semibold text-cyan-300 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span>Download AEGIS.exe (Windows)</span>
              </a>
            <p className="mt-2 text-xs text-slate-400">Requires Windows 10/11 (64-bit) with MetaTrader 5 installed.</p>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}