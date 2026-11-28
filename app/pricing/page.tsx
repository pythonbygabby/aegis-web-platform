import React from 'react';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center px-6 relative overflow-hidden py-12">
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

        {/* Pricing Card Matrix */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto text-left">
          
          {/* Tier 1: Monthly SaaS Pass */}
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between space-y-6 hover:border-slate-700 transition">
            <div className="space-y-4">
              <div className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">Monthly SaaS Pass</div>
              <div className="text-4xl font-black">$49 <span className="text-sm font-normal text-slate-400">/ month</span></div>
              <p className="text-sm text-slate-400">Perfect for retail scalpers looking to utilize live machine learning indicators on personal accounts.</p>
              <ul className="text-sm text-slate-300 space-y-2 pt-2">
                <li>• Live SCALP / SWING multi-engine execution</li>
                <li>• XGBoost Sunday optimization tuning scripts</li>
                <li>• Local hardware-locked AES encryption security</li>
              </ul>
            </div>
            <form action="/api/checkout/monthly" method="POST">
              <button type="submit" className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition">
                Subscribe Monthly
              </button>
            </form>
          </div>

          {/* Tier 2: Institutional Lifetime */}
          <div className="p-8 rounded-2xl border border-cyan-500/40 bg-cyan-950/20 backdrop-blur-md flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-cyan-500 text-slate-950 font-bold text-xxs px-3 py-1 rounded-bl-xl uppercase tracking-widest">Best Value</div>
            <div className="space-y-4">
              <div className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">Institutional Lifetime</div>
              <div className="text-4xl font-black">$399 <span className="text-sm font-normal text-slate-400">/ one-time</span></div>
              <p className="text-sm text-slate-400">Built for algorithmic professionals requiring lifetime updates, custom indicators mapping, and raw source file layouts access.</p>
              <ul className="text-sm text-slate-300 space-y-2 pt-2">
                <li>• Everything inside the Monthly SaaS package</li>
                <li>• Priority discord technical analyst support channels</li>
                <li>• Unlimited concurrent broker multi-account logging links</li>
              </ul>
            </div>
            <form action="/api/checkout/lifetime" method="POST">
              <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-bold rounded-xl transition">
                Get Lifetime Access
              </button>
            </form>
          </div>

        </div>
      </div>
    </main>
  );
}
