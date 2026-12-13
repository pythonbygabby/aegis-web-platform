import Link from "next/link";
import React from 'react';

const PRO_URL = process.env.NEXT_PUBLIC_SELAR_PRO_URL || 'https://selar.com/pg97z373m6';
const VIP_URL = process.env.NEXT_PUBLIC_SELAR_VIP_URL || 'https://selar.com/gt06b09kd8';
const ENTERPRISE_URL = process.env.NEXT_PUBLIC_SELAR_ENTERPRISE_URL || 'https://selar.com/i83ym677ez';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-base)] text-slate-100 flex flex-col items-center justify-center px-6 relative overflow-hidden py-12">
      {/* "← Home" Link at Top-Left */}
      <Link href="/" className="fixed top-6 left-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-slate-800 hover:border-cyan-500/30 text-slate-400 hover:text-cyan-400 text-xs font-medium shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-all duration-150 active:scale-[0.98] backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span className="hidden sm:inline">Home</span>
      </Link>
      {/* Single ambient glow — tinted to product world */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[380px] h-[380px] bg-cyan-500/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full z-10 space-y-14 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-balance bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent leading-[1.05]">
            Choose Your Access Layer
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Transparent pricing for independent scalpers, algorithmic traders, and institutional desks. No hidden fees.
          </p>
        </div>

        {/* Pricing Card Matrix - Three Tiers */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto text-left">

          {/* Tier 1: PRO */}
          <article className="p-8 rounded-2xl border border-slate-800 bg-[var(--bg-elevated)] backdrop-blur-md flex flex-col justify-between space-y-6 hover:border-cyan-500/30 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold tracking-wider uppercase">
                PRO
              </div>
              <div className="text-4xl md:text-5xl font-black tabular-nums text-white">₦72,000 <span className="text-sm font-normal text-slate-400">/ month</span></div>
              <p className="text-sm text-slate-400 leading-relaxed">For retail scalpers running live ML-tuned engines on personal MT5 accounts.</p>
              <ul className="text-sm text-slate-300 space-y-2.5 pt-2 border-t border-slate-800/50">
                <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Live SCALP / SWING multi-engine execution</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> XGBoost Sunday optimization tuning scripts</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Local hardware-locked AES encryption</li>
                <li className="flex items-start gap-2"><span className="text-emerald-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Real-time equity curve & signal validation feed</li>
              </ul>
            </div>
            <a
              href={PRO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-[0_4px_14px_-4px_rgba(0,212,126,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] text-center block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Subscribe PRO
            </a>
          </article>

          {/* Tier 2: VIP */}
          <article className="relative p-8 rounded-2xl border border-amber-500/30 bg-amber-500/5 backdrop-blur-md flex flex-col justify-between space-y-6 overflow-hidden transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-bold text-[10px] px-3 py-1 rounded-bl-xl uppercase tracking-widest">Best Value</div>
            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs font-semibold tracking-wider uppercase">
                VIP
              </div>
              <div className="text-4xl md:text-5xl font-black tabular-nums text-white">₦700,000 <span className="text-sm font-normal text-slate-400">/ quarter</span></div>
              <p className="text-sm text-slate-400 leading-relaxed">For serious algo traders needing priority support, custom indicators, and multi-account management.</p>
              <ul className="text-sm text-slate-300 space-y-2.5 pt-2 border-t border-slate-800/50">
                <li className="flex items-start gap-2"><span className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Everything in PRO tier</li>
                <li className="flex items-start gap-2"><span className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Priority Discord technical analyst support</li>
                <li className="flex items-start gap-2"><span className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Custom indicator mapping & raw source access</li>
                <li className="flex items-start gap-2"><span className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Unlimited concurrent broker multi-account links</li>
                <li className="flex items-start gap-2"><span className="text-amber-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Advanced risk management dashboard</li>
              </ul>
            </div>
            <a
              href={VIP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 w-full py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-bold rounded-xl shadow-[0_4px_14px_-4px_rgba(255,184,0,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] text-center block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Subscribe VIP
            </a>
          </article>

          {/* Tier 3: ENTERPRISE */}
          <article className="p-8 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 backdrop-blur-md flex flex-col justify-between space-y-6 hover:border-indigo-500/50 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold tracking-wider uppercase">
                ENTERPRISE
              </div>
              <div className="text-4xl md:text-5xl font-black tabular-nums text-white">₦1,800,000 <span className="text-sm font-normal text-slate-400">/ year</span></div>
              <p className="text-sm text-slate-400 leading-relaxed">For institutional desks and fund managers requiring white-glove onboarding, SLAs, and dedicated infrastructure.</p>
              <ul className="text-sm text-slate-300 space-y-2.5 pt-2 border-t border-slate-800/50">
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Everything in VIP tier</li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Dedicated onboarding & white-glove setup</li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> SLA-backed uptime & priority bug fixes</li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Dedicated infrastructure & co-location options</li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Custom strategy development & backtesting</li>
                <li className="flex items-start gap-2"><span className="text-indigo-400 shrink-0 mt-0.5" aria-hidden="true">▸</span> Direct line to core engineering team</li>
              </ul>
            </div>
            <a
              href={ENTERPRISE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-gradient-to-r from-indigo-400 to-purple-500 hover:from-indigo-300 hover:to-purple-400 text-slate-950 font-bold rounded-xl shadow-[0_4px_14px_-4px_rgba(99,102,241,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] text-center block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Contact Sales
            </a>
          </article>

        </div>

        {/* Footer Note */}
        <div className="text-center pt-10">
          <p className="text-xs text-slate-500 max-w-2xl mx-auto leading-relaxed">
            All payments securely processed via Selar. License keys generated instantly upon payment and delivered via email & dashboard.
            <br />
            <span className="text-cyan-400">Use the exact email from Selar checkout in the dashboard's "Recover License Key" widget (or check your redirect) after payment.</span>
            <Link href="/dashboard" className="text-cyan-400 hover:underline ml-1 inline-block mt-2">Manage your license →</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

