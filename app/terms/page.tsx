"use client";

import React from 'react';
import Link from 'next/link';

export default function TermsPage() {
  return (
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

      <div className="max-w-4xl mx-auto space-y-12 z-10 relative">
        <header className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter text-balance bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent leading-[1.05]">
            Terms of Service
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Last updated: December 2024</p>
        </header>

        <div className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">1. Acceptance of Terms</h2>
            <p className="text-slate-300 leading-relaxed">
              By accessing and using the AEGIS AI Trading Platform ("Platform"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these Terms, you may not use the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">2. Trading Risk Disclaimer</h2>
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 space-y-3">
              <p className="font-bold flex items-center gap-2"><svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg> IMPORTANT RISK WARNING</p>
              <p className="text-sm">
                Trading financial instruments (Forex, CFDs, Metals) carries a high level of risk and may not be suitable for all investors.
                The high degree of leverage can work against you as well as for you. Before deciding to trade, you should carefully consider
                your investment objectives, level of experience, and risk appetite.
              </p>
              <p className="text-sm">
                <strong>Past performance is not indicative of future results.</strong> The AEGIS AI Trading Platform provides automated
                trading signals and execution tools, but does not guarantee profits. You may lose all or a substantial portion of your
                invested capital. Never trade with money you cannot afford to lose.
              </p>
              <p className="text-sm">
                The AI-generated signals are based on historical data and algorithmic models. They do not constitute financial advice.
                You are solely responsible for all trading decisions made using the Platform.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">3. License and Subscription</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Access to the Platform requires a valid license purchased through Selar. Licenses are tiered (PRO, VIP, ENTERPRISE)
              with different feature sets and limits. Licenses are personal and non-transferable.
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> <span className="text-slate-300"><strong>PRO:</strong> ₦72,000/month — Core features, standard support</span></li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-amber-400 shrink-0 mt-0.5">▸</span> <span className="text-slate-300"><strong>VIP:</strong> ₦700,000/quarter — Priority support, custom indicators, multi-account</span></li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-indigo-400 shrink-0 mt-0.5">▸</span> <span className="text-slate-300"><strong>ENTERPRISE:</strong> ₦1,800,000/year — Dedicated infrastructure, SLA, custom development</span></li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              Subscriptions auto-renew unless cancelled. Refunds are handled per Selar's refund policy.
              License keys are tied to the purchasing email and MT5 account ID.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">4. User Responsibilities</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Maintain the security of your license key, MT5 credentials, and portal PIN</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Ensure compliance with your broker's terms and local regulations</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Monitor your positions and risk exposure at all times</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Do not reverse-engineer, decompile, or attempt to extract the AI models</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Do not share your license key or allow unauthorized access</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">5. Intellectual Property</h2>
            <p className="text-slate-300 leading-relaxed">
              All rights, title, and interest in the Platform, including AI models, algorithms, UI, and underlying technology,
              are owned by AEGIS AI Trading. You are granted a limited, revocable license to use the Platform per your subscription tier.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">6. Limitation of Liability</h2>
            <p className="text-slate-300 leading-relaxed">
              To the maximum extent permitted by law, AEGIS AI Trading shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages, or any loss of profits, data, or business opportunities arising from your use
              of the Platform. Our total liability shall not exceed the amount you paid for your current subscription period.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">7. Termination</h2>
            <p className="text-slate-300 leading-relaxed">
              We may suspend or terminate your access immediately for breach of these Terms, including unauthorized sharing,
              fraudulent activity, or non-payment. Upon termination, your license is revoked and no refunds are provided for
              the current subscription period.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">8. Governing Law</h2>
            <p className="text-slate-300 leading-relaxed">
              These Terms are governed by the laws of the jurisdiction where AEGIS AI Trading operates. Disputes shall be resolved
              through binding arbitration in accordance with the rules of the applicable arbitration body.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">9. Changes to Terms</h2>
            <p className="text-slate-300 leading-relaxed">
              We may update these Terms at any time. Continued use of the Platform after changes constitutes acceptance.
              Material changes will be communicated via email or in-app notification.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">10. Contact</h2>
            <p className="text-slate-300 leading-relaxed">
              For questions about these Terms, contact us at <a href="mailto:gabriel.etok14@gmail.com" className="text-cyan-400 hover:underline">
                gabriel.etok14@gmail.com
              </a>.
            </p>
          </section>
        </div>

        <footer className="text-center text-sm text-slate-500 pt-6 border-t border-slate-800/50">
          <p>By using AEGIS AI Trading Platform, you acknowledge that you have read, understood, and agree to these Terms.</p>
        </footer>
      </div>
    </main>
  );
}

