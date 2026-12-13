"use client";

import React from 'react';
import Link from 'next/link';

export default function EulaPage() {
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
            End User License Agreement (EULA)
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">AEGIS AI Trading Desktop Software &amp; Platform<br /><span className="text-sm">Last updated: December 2024 | Version 1.0</span></p>
        </header>

        <div className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">1. License Grant</h2>
            <p className="text-slate-300 leading-relaxed">
              AEGIS AI Trading ("Licensor") grants you ("Licensee") a limited, non-exclusive, non-transferable, revocable license to:
            </p>
            <ul className="space-y-2 mt-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Install and use the AEGIS AI Trading desktop application ("Software") on devices you own or control</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Access the AEGIS AI Trading web platform ("Platform") via your licensed account</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Use the AI trading signals, risk management tools, and portfolio analytics for personal trading</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              This license is personal to you and tied to your purchased subscription tier (PRO, VIP, ENTERPRISE).
              The license key is bound to your email address and MT5 account ID.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">2. Restrictions</h2>
            <p className="text-slate-300 leading-relaxed">
              You shall not, and shall not permit any third party to:
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Copy, modify, distribute, sublicense, lease, or rent the Software</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Reverse engineer, decompile, disassemble, or attempt to derive source code</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Remove or alter any proprietary notices, labels, or watermarks</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Share your license key or allow unauthorized access to the Platform</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Use the Software for any unlawful or unauthorized purpose</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Create derivative works based on the Software or its AI models</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Circumvent any technical protection measures or licensing controls</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Benchmark or performance test the AI models without written consent</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">3. Intellectual Property</h2>
            <p className="text-slate-300 leading-relaxed">
              All rights, title, and interest in the Software, Platform, AI models, algorithms, user interface,
              documentation, and all related intellectual property rights are and shall remain the exclusive
              property of AEGIS AI Trading and its licensors. This Agreement does not grant you any ownership
              rights in the Software or Platform.
            </p>
            <p className="text-slate-300 leading-relaxed mt-2">
              All trademarks, service marks, trade names, and logos ("Marks") are the property of AEGIS AI Trading.
              You may not use the Marks without prior written permission.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">4. Subscription and Fees</h2>
            <p className="text-slate-300 leading-relaxed">
              Access requires a valid paid subscription through Selar. Subscription tiers:
            </p>
            <ul className="space-y-2 mt-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> <strong>PRO:</strong> ₦72,000/month — Core features, standard support</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-amber-400 shrink-0 mt-0.5">▸</span> <strong>VIP:</strong> ₦700,000/quarter — Priority support, custom indicators, multi-account</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-indigo-400 shrink-0 mt-0.5">▸</span> <strong>ENTERPRISE:</strong> ₦1,800,000/year — Dedicated infrastructure, SLA, custom development</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              Subscriptions auto-renew unless cancelled before the renewal date. Fees are non-refundable except
              as required by applicable law or Selar's refund policy. Price changes will be communicated
              30 days in advance.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">5. Trading Risk Acknowledgment</h2>
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 space-y-3">
              <p className="font-bold flex items-center gap-2"><svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg> CRITICAL RISK ACKNOWLEDGMENT</p>
              <p className="text-sm">
                By using this Software, you acknowledge that trading financial instruments (Forex, CFDs, Metals)
                involves substantial risk of loss and is not suitable for all investors. The Software provides
                AI-generated trading signals and automation tools, but <strong>does not guarantee profits</strong>.
              </p>
              <p className="text-sm">
                <strong>You may lose all or a substantial portion of your invested capital.</strong> Never trade
                with money you cannot afford to lose. Past performance is not indicative of future results.
                The AI models are based on historical data and statistical patterns, which may not predict
                future market behavior.
              </p>
              <p className="text-sm">
                You are solely responsible for all trading decisions, position sizing, risk management, and
                compliance with your broker's terms and applicable regulations.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">6. Updates and Maintenance</h2>
            <p className="text-slate-300 leading-relaxed">
              We may provide updates, patches, or new versions automatically or upon request.
              Updates may include bug fixes, performance improvements, new features, or AI model retraining.
              We reserve the right to modify or discontinue features with reasonable notice.
              You are responsible for maintaining a compatible MT5 terminal and internet connection.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">7. Term and Termination</h2>
            <p className="text-slate-300 leading-relaxed">
              This Agreement begins upon license activation and continues for the subscription term.
              We may terminate immediately for breach, including:
            </p>
            <ul className="space-y-2 mt-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Unauthorized sharing or distribution of license keys</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Reverse engineering or tampering with the Software</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Non-payment of subscription fees</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> Fraudulent activity or violation of applicable laws</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              Upon termination, your license is revoked, access is disabled, and no refunds are provided for
              the current subscription period. Sections 3, 5, 6, 8, 9, and 10 survive termination.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">8. Disclaimer of Warranties</h2>
            <p className="text-slate-300 leading-relaxed">
              THE SOFTWARE AND PLATFORM ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND,
              EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY,
              FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, AND ACCURACY OF TRADING SIGNALS.
              WE DO NOT WARRANT UNINTERRUPTED OR ERROR-FREE OPERATION.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">9. Limitation of Liability</h2>
            <p className="text-slate-300 leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, AEGIS AI TRADING SHALL NOT BE LIABLE FOR ANY INDIRECT,
              INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA,
              OR BUSINESS OPPORTUNITIES. OUR TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT PAID FOR THE
              CURRENT SUBSCRIPTION PERIOD.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">10. Indemnification</h2>
            <p className="text-slate-300 leading-relaxed">
              You agree to indemnify, defend, and hold harmless AEGIS AI Trading from and against any claims,
              damages, losses, or expenses (including attorneys' fees) arising from your breach of this Agreement,
              your trading activities, or violation of any third-party rights.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">11. Export Compliance</h2>
            <p className="text-slate-300 leading-relaxed">
              You shall comply with all applicable export control laws and regulations. You may not export or
              re-export the Software to any embargoed country or restricted party.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">12. Governing Law and Disputes</h2>
            <p className="text-slate-300 leading-relaxed">
              This Agreement is governed by the laws of the jurisdiction where AEGIS AI Trading operates.
              Disputes shall be resolved through binding arbitration in English, in the applicable jurisdiction,
              in accordance with the rules of the relevant arbitration body. The prevailing party is entitled
              to reasonable attorneys' fees and costs.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">13. General Provisions</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Entire Agreement:</strong> This EULA constitutes the complete agreement between you and AEGIS AI Trading.</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Severability:</strong> If any provision is unenforceable, the remainder remains in effect.</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Waiver:</strong> Failure to enforce a right does not constitute a waiver.</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Assignment:</strong> You may not assign this Agreement without our written consent. We may assign freely.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">14. Contact</h2>
            <p className="text-slate-300 leading-relaxed">
              For questions about this Agreement, contact us at
              <a href="mailto:gabriel.etok14@gmail.com" className="text-cyan-400 hover:underline">
                gabriel.etok14@gmail.com
              </a>.
            </p>
          </section>

          <div className="pt-8 border-t border-slate-800/50">
            <p className="text-center text-sm text-slate-500">
              BY INSTALLING OR USING THE AEGIS AI TRADING SOFTWARE, YOU ACKNOWLEDGE THAT YOU HAVE READ,
              UNDERSTOOD, AND AGREE TO BE BOUND BY THIS END USER LICENSE AGREEMENT.
            </p>
          </div>
        </div>

        <footer className="text-center text-sm text-slate-500 pt-6 border-t border-slate-800/50">
          <p>AEGIS AI Trading — End User License Agreement v1.0</p>
        </footer>
      </div>
    </main>
  );
}

