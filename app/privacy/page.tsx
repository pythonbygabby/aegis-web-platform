"use client";

import React from 'react';
import Link from 'next/link';

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">Last updated: December 2024</p>
        </header>

        <div className="p-6 sm:p-8 rounded-2xl border border-slate-800/50 bg-[var(--bg-elevated)] backdrop-blur-md space-y-10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">1. Introduction</h2>
            <p className="text-slate-300 leading-relaxed">
              AEGIS AI Trading ("we", "our", "us") is committed to protecting your privacy. This Privacy Policy explains how we collect,
              use, disclose, and safeguard your information when you use our AI Trading Platform ("Platform").
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">2. Information We Collect</h2>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Personal Information</h3>
            <ul className="space-y-2 mb-4">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Email address (for license delivery and account recovery)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> MT5 Account ID (for license binding and telemetry)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Portal PIN (hashed, for authentication)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> License key (tier, status, metadata)</li>
            </ul>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Trading Data</h3>
            <ul className="space-y-2 mb-4">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Open positions, equity, balance, P&amp;L</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Signal history and AI analysis results</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> Trading mode, symbols, risk settings</li>
            </ul>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Technical Data</h3>
            <ul className="space-y-2 mb-4">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-amber-400 shrink-0 mt-0.5">▸</span> IP address, browser type, device info</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-amber-400 shrink-0 mt-0.5">▸</span> Usage analytics, feature interactions</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-amber-400 shrink-0 mt-0.5">▸</span> Error logs, performance metrics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">2.1 Payment Information</h2>
            <p className="text-slate-300 leading-relaxed">
              Payments are processed by <strong>Selar</strong>. We do not store full credit card numbers, CVV codes, or bank details.
              Selar provides us with transaction reference, amount, email, and subscription metadata only.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">3. How We Use Your Information</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Provision and management of your license subscription</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Delivery of trading signals, telemetry, and AI analysis</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> License binding to MT5 account and portal authentication</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Payment processing and subscription management via Selar</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Account recovery via email (license key delivery)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Security monitoring, fraud prevention, abuse detection</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Legal compliance, regulatory reporting, dispute resolution</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Platform improvement, AI model training (anonymized, aggregated)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">4. Data Sharing and Disclosure</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              We do not sell your personal information. We share data only as follows:
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> <strong>Selar:</strong> Payment processing, subscription management</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-indigo-400 shrink-0 mt-0.5">▸</span> <strong>NVIDIA NIM API:</strong> AI signal analysis (anonymized, no PII)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-emerald-400 shrink-0 mt-0.5">▸</span> <strong>MetaTrader 5:</strong> Trade execution, account info (via your local MT5 terminal)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-rose-400 shrink-0 mt-0.5">▸</span> <strong>Legal authorities:</strong> When required by law, court order, or regulatory request</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-slate-400 shrink-0 mt-0.5">▸</span> <strong>Service providers:</strong> Hosting (Vercel), database (Upstash Redis) — under strict DPAs</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">5. Data Retention</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> License data: 7 years after license expiration (legal/compliance)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Telemetry/trading data: 90 days (rolling window, auto-pruned)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Webhook logs: 1 year</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Error logs: 30 days</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Account data: Until deletion request (see Section 7)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">6. Data Security</h2>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> All API traffic encrypted via TLS 1.3</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> License keys encrypted at rest (AES-256, hardware-locked keys)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Portal PINs hashed with PBKDF2 (600k iterations)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Upstash Redis with TLS, authentication tokens</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Vercel edge network with DDoS protection, WAF</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> Regular security audits and dependency scanning</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">7. Your Rights</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Under GDPR, CCPA, and similar regulations, you have the right to:
            </p>
            <ul className="space-y-2 mb-4">
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Access:</strong> Request a copy of your personal data</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Rectification:</strong> Correct inaccurate data</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Erasure:</strong> Request deletion of your account and data (DELETE /api/account)</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Portability:</strong> Receive your data in portable format</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Restriction:</strong> Limit processing of your data</li>
              <li className="flex items-start gap-2 p-3 rounded-lg border border-slate-800/50 bg-slate-950/50"><span className="text-cyan-400 shrink-0 mt-0.5">▸</span> <strong>Objection:</strong> Object to processing for direct marketing</li>
            </ul>
            <p className="text-slate-300 leading-relaxed">
              To exercise these rights, contact <a href="mailto:gabriel.etok14@gmail.com" className="text-cyan-400 hover:underline">gabriel.etok14@gmail.com</a>
              or use the <Link href="/dashboard" className="text-cyan-400 hover:underline">Dashboard</Link> account deletion feature.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">8. International Transfers</h2>
            <p className="text-slate-300 leading-relaxed">
              Your data may be processed on servers in the United States and European Union.
              We ensure adequate protection through Standard Contractual Clauses (SCCs) and reliance on
              adequacy decisions where applicable.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">9. Children's Privacy</h2>
            <p className="text-slate-300 leading-relaxed">
              The Platform is not intended for individuals under 18. We do not knowingly collect data from minors.
              If we discover we have collected data from a minor, we will delete it immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">10. Changes to This Policy</h2>
            <p className="text-slate-300 leading-relaxed">
              We may update this Privacy Policy periodically. Material changes will be notified via email and in-app banner.
              Continued use constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">11. Contact</h2>
            <p className="text-slate-300 leading-relaxed">
              For privacy inquiries, contact our Data Protection Officer at
              <a href="mailto:gabriel.etok14@gmail.com" className="text-cyan-400 hover:underline">
                gabriel.etok14@gmail.com
              </a>.
            </p>
          </section>
        </div>

        <footer className="text-center text-sm text-slate-500 pt-6 border-t border-slate-800/50">
          <p>Your privacy matters. We are committed to protecting your data.</p>
        </footer>
      </div>
    </main>
  );
}

