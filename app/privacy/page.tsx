"use client";

import React from 'react';
import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-12 relative overflow-hidden">
      {/* "← Home" Link at Top-Left */}
      <Link href="/" className="fixed top-6 left-6 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-slate-800 text-slate-400 hover:text-cyan-400 text-xs font-medium transition backdrop-blur-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span className="hidden sm:inline">Home</span>
      </Link>
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto space-y-10 z-10 relative">
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Privacy Policy
          </h1>
          <p className="text-slate-400 mt-4 max-w-2xl mx-auto">
            Last updated: December 2024
          </p>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md space-y-8">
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
            <ul className="list-disc list-inside text-slate-300 space-y-1 mb-4">
              <li>Email address (for license delivery and account recovery)</li>
              <li>MT5 Account ID (for license binding and telemetry)</li>
              <li>Portal PIN (hashed, for authentication)</li>
              <li>License key (tier, status, metadata)</li>
            </ul>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Trading Data</h3>
            <ul className="list-disc list-inside text-slate-300 space-y-1 mb-4">
              <li>Open positions, equity, balance, P&L</li>
              <li>Signal history and AI analysis results</li>
              <li>Trading mode, symbols, risk settings</li>
            </ul>
            <h3 className="text-lg font-semibold text-slate-200 mb-2">Technical Data</h3>
            <ul className="list-disc list-inside text-slate-300 space-y-1 mb-4">
              <li>IP address, browser type, device info</li>
              <li>Usage analytics, feature interactions</li>
              <li>Error logs, performance metrics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">2.1 Payment Information</h2>
            <p className="text-slate-300 leading-relaxed">
              Payments are processed by <strong>Paystack</strong>. We do not store full credit card numbers, CVV codes, or bank details.
              Paystack provides us with transaction reference, amount, email, and subscription metadata only.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li>Provision and management of your license subscription</li>
              <li>Delivery of trading signals, telemetry, and AI analysis</li>
              <li>License binding to MT5 account and portal authentication</li>
              <li>Payment processing and subscription management via Paystack</li>
              <li>Account recovery via email (license key delivery)</li>
              <li>Security monitoring, fraud prevention, abuse detection</li>
              <li>Legal compliance, regulatory reporting, dispute resolution</li>
              <li>Platform improvement, AI model training (anonymized, aggregated)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">4. Data Sharing and Disclosure</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              We do not sell your personal information. We share data only as follows:
            </p>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li><strong>Paystack:</strong> Payment processing, subscription management</li>
              <li><strong>NVIDIA NIM API:</strong> AI signal analysis (anonymized, no PII)</li>
              <li><strong>MetaTrader 5:</strong> Trade execution, account info (via your local MT5 terminal)</li>
              <li><strong>Legal authorities:</strong> When required by law, court order, or regulatory request</li>
              <li><strong>Service providers:</strong> Hosting (Vercel), database (Upstash Redis) - under strict DPAs</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">5. Data Retention</h2>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li>License data: 7 years after license expiration (legal/compliance)</li>
              <li>Telemetry/trading data: 90 days (rolling window, auto-pruned)</li>
              <li>Webhook logs: 1 year</li>
              <li>Error logs: 30 days</li>
              <li>Account data: Until deletion request (see Section 7)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">6. Data Security</h2>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li>All API traffic encrypted via TLS 1.3</li>
              <li>License keys encrypted at rest (AES-256, hardware-locked keys)</li>
              <li>Portal PINs hashed with PBKDF2 (600k iterations)</li>
              <li>Upstash Redis with TLS, authentication tokens</li>
              <li>Vercel edge network with DDoS protection, WAF</li>
              <li>Regular security audits and dependency scanning</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-cyan-400 mb-4">7. Your Rights</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Under GDPR, CCPA, and similar regulations, you have the right to:
            </p>
            <ul className="list-disc list-inside text-slate-300 space-y-2">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Rectification:</strong> Correct inaccurate data</li>
              <li><strong>Erasure:</strong> Request deletion of your account and data (DELETE /api/account)</li>
              <li><strong>Portability:</strong> Receive your data in portable format</li>
              <li><strong>Restriction:</strong> Limit processing of your data</li>
              <li><strong>Objection:</strong> Object to processing for direct marketing</li>
            </ul>
            <p className="text-slate-300 leading-relaxed mt-4">
              To exercise these rights, contact <a href="mailto:privacy@aegis-ai-trading.com" className="text-cyan-400 hover:underline">privacy@aegis-ai-trading.com</a>
              or use the <a href="/dashboard" className="text-cyan-400 hover:underline">Dashboard</a> account deletion feature.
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
              <a href="mailto:privacy@aegis-ai-trading.com" className="text-cyan-400 hover:underline">
                privacy@aegis-ai-trading.com
              </a>.
            </p>
          </section>
        </div>

        <div className="text-center text-sm text-slate-500">
          <p>Your privacy matters. We are committed to protecting your data.</p>
        </div>
      </div>
    </main>
  );
}