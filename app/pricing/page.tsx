import Link from "next/link";
import React from 'react';

const PRO_URL = process.env.NEXT_PUBLIC_SELAR_PRO_URL || 'https://selar.com/pg97z373m6';
const VIP_URL = process.env.NEXT_PUBLIC_SELAR_VIP_URL || 'https://selar.com/gt06b09kd8';
const ENTERPRISE_URL = process.env.NEXT_PUBLIC_SELAR_ENTERPRISE_URL || 'https://selar.com/i83ym677ez';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-6 relative overflow-hidden py-12">
      {/* "â† Home" Link at Top-Left */}
      <Link href="/" className="fixed top-6 left-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-slate-800 text-slate-400 hover:text-cyan-400 text-xs font-medium transition backdrop-blur-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span className="hidden sm:inline">Home</span>
      </Link>
      {/* Background Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl w-full z-10 space-y-12 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
            Choose Your Access Layer
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Transparent pricing packages built to suit independent retail traders and automated portfolio managers alike.
          </p>
        </div>

        {/* Pricing Card Matrix - Three Tiers */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto text-left">

          {/* Tier 1: PRO */}
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between space-y-6 hover:border-slate-700 transition">
            <div className="space-y-4">
              <div className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">PRO</div>
              <div className="text-4xl font-black">â‚¦72,000 <span className="text-sm font-normal text-slate-400">/ month</span></div>
              <p className="text-sm text-slate-400">Perfect for retail scalpers looking to utilize live machine learning indicators on personal accounts.</p>
              <ul className="text-sm text-slate-300 space-y-2 pt-2">
                <li>â€¢ Live SCALP / SWING multi-engine execution</li>
                <li>â€¢ XGBoost Sunday optimization tuning scripts</li>
                <li>â€¢ Local hardware-locked AES encryption security</li>
                <li>â€¢ Real-time equity curve & signal validation feed</li>
              </ul>
            </div>
            <a
              href={PRO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition text-center block"
            >
              Subscribe PRO
            </a>
          </div>

          {/* Tier 2: VIP */}
          <div className="p-8 rounded-2xl border border-amber-500/40 bg-amber-950/20 backdrop-blur-md flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-amber-500 text-slate-950 font-bold text-xxs px-3 py-1 rounded-bl-xl uppercase tracking-widest">Best Value</div>
            <div className="space-y-4">
              <div className="text-xs font-semibold tracking-wider text-amber-400 uppercase">VIP</div>
              <div className="text-4xl font-black">â‚¦800,000 <span className="text-sm font-normal text-slate-400">/ quarter</span></div>
              <p className="text-sm text-slate-400">Built for serious algorithmic traders requiring priority support, custom indicators, and multi-account management.</p>
              <ul className="text-sm text-slate-300 space-y-2 pt-2">
                <li>â€¢ Everything in PRO tier</li>
                <li>â€¢ Priority Discord technical analyst support</li>
                <li>â€¢ Custom indicator mapping & raw source access</li>
                <li>â€¢ Unlimited concurrent broker multi-account links</li>
                <li>â€¢ Advanced risk management dashboard</li>
              </ul>
            </div>
            <a
              href={VIP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-bold rounded-xl transition text-center block"
            >
              Subscribe VIP
            </a>
          </div>

          {/* Tier 3: ENTERPRISE */}
          <div className="p-8 rounded-2xl border border-indigo-500/40 bg-indigo-950/20 backdrop-blur-md flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">ENTERPRISE</div>
              <div className="text-4xl font-black">â‚¦1,800,000 <span className="text-sm font-normal text-slate-400">/ year</span></div>
              <p className="text-sm text-slate-400">Built for institutional desks and fund managers requiring white-glove onboarding, SLA guarantees, and dedicated infrastructure.</p>
              <ul className="text-sm text-slate-300 space-y-2 pt-2">
                <li>â€¢ Everything in VIP tier</li>
                <li>â€¢ Dedicated onboarding & white-glove setup</li>
                <li>â€¢ SLA-backed uptime & priority bug fixes</li>
                <li>â€¢ Dedicated infrastructure & co-location options</li>
                <li>â€¢ Custom strategy development & backtesting</li>
                <li>â€¢ Direct line to core engineering team</li>
              </ul>
            </div>
            <a
              href={ENTERPRISE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-gradient-to-r from-indigo-400 to-purple-500 hover:from-indigo-300 hover:to-purple-400 text-slate-950 font-bold rounded-xl transition text-center block"
            >
              Contact Sales
            </a>
          </div>

        </div>

        {/* Footer Note */}
        <div className="text-center pt-8">
          <p className="text-xs text-slate-500 max-w-2xl mx-auto">
            All payments securely processed via Selar. License keys are generated instantly upon successful payment and delivered via email & dashboard.
            <br />
            <span className="text-cyan-400">Note: Enter the exact email used at Selar checkout in the dashboard's "Recover / Retrieve License Key" widget (or check your redirect) right after payment.</span>
            <a href="/dashboard" className="text-cyan-400 hover:underline ml-1">Manage your license â†’</a>
          </p>
        </div>
      </div>
    </main>
  );
}

