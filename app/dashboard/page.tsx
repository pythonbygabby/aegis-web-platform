"use client";

import React, { useEffect, useState } from 'react';
import { DashboardCards } from '@/components/dashboard/DashboardCards';
import { EquityCurve } from '@/components/charts/EquityCurve';
import { SignalFeed } from '@/components/trading/SignalFeed';

const DEFAULT_MAIN_4 = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];

const DEFAULT_FOREX_METALS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD",
  "AUDUSD", "USDCAD", "USDCHF", "NZDUSD",
  "EURGBP", "EURJPY", "GBPJPY", "AUDJPY", "CADJPY", "CHFJPY",
  "EURAUD", "EURCAD", "EURCHF", "GBPAUD", "GBPCAD", "GBPCHF",
  "XAGUSD"
];

export default function SubscriberUserDashboard() {
  const [telemetry, setTelemetry] = useState<any>(null);
  const [accountId, setAccountId] = useState<string>("");
  const [userPin, setUserPin] = useState<string>("");
  const [licenseKey, setLicenseKey] = useState<string>("");
  const [accountIdInput, setAccountIdInput] = useState<string>("");
  const [userPinInput, setUserPinInput] = useState<string>("");
  const [licenseKeyInput, setLicenseKeyInput] = useState<string>("");
  const [authError, setAuthError] = useState<boolean>(false);
  const [licenseError, setLicenseError] = useState<string>("");
  const [cmdPending, setCmdPending] = useState<string>("");
  const [paymentConfirmed, setPaymentConfirmed] = useState<{ licenseKey: string; tier: string } | null>(null);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState<boolean>(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState<boolean>(false);
  const [recoveryEmail, setRecoveryEmail] = useState<string>("");
  const [recoveryStatus, setRecoveryStatus] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    const savedAccountId = localStorage.getItem("aegis_account_id") || "";
    const savedPin = localStorage.getItem("aegis_user_pin") || "";
    const savedLicenseKey = localStorage.getItem("aegis_license_key") || "";
    setAccountId(savedAccountId);
    setUserPin(savedPin);
    setLicenseKey(savedLicenseKey);
  }, []);

  // Check for payment reference in URL and auto-verify
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const reference = searchParams.get('reference') || searchParams.get('trxref');

    if (reference) {
      verifyPaymentReference(reference);
    }
  }, []);

  const verifyPaymentReference = async (reference: string) => {
    setIsVerifyingPayment(true);
    try {
      const res = await fetch(`/api/license?reference=${encodeURIComponent(reference)}`);
      const data = await res.json();

      if (data.success && data.license) {
        const licenseKey = data.license.key;
        setPaymentConfirmed({ licenseKey: licenseKey, tier: data.license.tier });
        setLicenseKeyInput(licenseKey); // Pre-fill the license key input
        // Clean up URL to remove reference parameter
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
      }
    } catch (err) {
      console.error('Payment verification error:', err);
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  const validateLicense = async (accountId: string, licenseKey: string): Promise<boolean> => {
    // If no license key provided, fail
    if (!licenseKey || licenseKey.trim() === '') {
      return false;
    }

    try {
      const res = await fetch('/api/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: licenseKey, account_id: accountId })
      });
      const data = await res.json();
      return data.success === true;
    } catch (err) {
      console.error('License validation error:', err);
      return false;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate license before saving
    const licenseValid = await validateLicense(accountIdInput.trim(), licenseKeyInput.trim());

    if (!licenseValid) {
      setLicenseError("Invalid or missing license key. Use the 'Forgot Key' link to recover it via email.");
      return;
    }

    setLicenseError("");
    localStorage.setItem("aegis_account_id", accountIdInput.trim());
    localStorage.setItem("aegis_user_pin", userPinInput.trim());
    localStorage.setItem("aegis_license_key", licenseKeyInput.trim());
    setAccountId(accountIdInput.trim());
    setUserPin(userPinInput.trim());
    setLicenseKey(licenseKeyInput.trim());
    setAuthError(false);
  };

  useEffect(() => {
    // Only need userPin and licenseKey for authentication
    if (!licenseKey) return;

    const fetchLiveMetrics = async () => {
      try {
        const headers: Record<string, string> = {
          'x-user-pin': userPin,
          'x-license-key': licenseKey,
          'x-account-id': accountId
        };

        const res = await fetch('/api/metrics', { headers });

        if (res.status === 401) {
          setAuthError(true);
          return;
        }
        if (res.ok) {
          setAuthError(false);
          const data = await res.json();
          setTelemetry(data);
          if (!data.pending_command) setCmdPending("");
        }
      } catch (err) {
        // Silent retry
      }
    };

    fetchLiveMetrics();
    const interval = setInterval(fetchLiveMetrics, 800);
    return () => clearInterval(interval);
  }, [userPin, licenseKey, accountId]);

  const sendRemoteCommand = async (action: "START" | "STOP" | "SET_MODE", mode?: string) => {
    setCmdPending(action === "SET_MODE" ? `Switching to ${mode}...` : `${action} command sent...`);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-user-pin': userPin,
      'x-license-key': licenseKey,
      'x-account-id': accountId
    };

    await fetch('/api/metrics', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        remote_command: { action, mode }
      })
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("aegis_account_id");
    localStorage.removeItem("aegis_user_pin");
    localStorage.removeItem("aegis_license_key");
    setAccountId("");
    setUserPin("");
    setLicenseKey("");
    setTelemetry(null);
  };

  const handleForgotKey = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!recoveryEmail || !recoveryEmail.includes('@')) {
      setRecoveryStatus({ success: false, message: 'Please enter a valid email address' });
      return;
    }
    setRecoveryStatus(null);
    try {
      const res = await fetch(`/api/license?email=${encodeURIComponent(recoveryEmail)}`);
      const data = await res.json();
      if (data.success && data.license) {
        setRecoveryStatus({ success: true, message: `License key sent to ${recoveryEmail}: ${data.license.key}` });
        setRecoveryEmail('');
        // Auto-close after 10 seconds
        setTimeout(() => setShowRecoveryModal(false), 10000);
      } else {
        setRecoveryStatus({ success: false, message: data.error || 'No license found for this email' });
      }
    } catch (err) {
      console.error('License recovery error:', err);
      setRecoveryStatus({ success: false, message: 'Failed to recover license. Please try again.' });
    }
  };

  const openRecoveryModal = () => {
    setShowRecoveryModal(true);
    setRecoveryEmail('');
    setRecoveryStatus(null);
  };

  const closeRecoveryModal = () => {
    setShowRecoveryModal(false);
    setRecoveryEmail('');
    setRecoveryStatus(null);
  };

  // Compute dashboard variables at component level (before returns)
  // Safe fallbacks for all telemetry properties to prevent blank screen on undefined access
  const equityHistory = telemetry?.equity_history ?? [];
  const chartData = equityHistory.length
    ? equityHistory
    : [{ time: "Live", equity: 0 }];

  const signals = telemetry?.recent_signals ?? [];
  const activeList: string[] = telemetry?.active_symbols ?? DEFAULT_MAIN_4;
  const availableList: string[] = telemetry?.available_symbols ?? DEFAULT_FOREX_METALS;
  const isRunning = Boolean(telemetry?.is_running);
  const activeMode = telemetry?.active_mode ?? "SCALP";
  const ownerName = telemetry?.owner_name ?? "Active Trader";
  const accountIdDisplay = telemetry?.account_id ?? "Connecting...";
  const holidayAlert = telemetry?.holiday_alert ?? "";

  if (authError || !licenseKey) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm p-6 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-4">
          {paymentConfirmed && (
            <div className="mb-4 p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-base">✅</span>
                <span className="font-bold text-emerald-300">Payment Confirmed!</span>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-400">Your license key has been verified and is ready to use.</p>
                <div className="flex gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-emerald-300 text-center">
                    {paymentConfirmed.licenseKey}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(paymentConfirmed.licenseKey);
                      setCmdPending('Copied!');
                      setTimeout(() => setCmdPending(''), 2000);
                    }}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition"
                  >
                    Copy Key
                  </button>
                </div>
                <p className="text-xs text-slate-500">Paste this key into your desktop <code className="font-mono">AEGIS_LAUNCHER.py</code> app</p>
              </div>
            </div>
          )}
          {isVerifyingPayment && (
            <div className="mb-4 p-4 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 text-center">
              <span className="text-sm">🔄 Verifying payment...</span>
            </div>
          )}
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm p-6 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-4"
          >
            <h2 className="text-xl font-bold">Aegis Mobile Vault</h2>
            <p className="text-xs text-slate-400">Enter your MT5 Account ID, Portal PIN, and License Key to unlock remote controls.</p>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">MT5 Account ID</label>
              <input
                type="text"
                value={accountIdInput}
                onChange={(e) => setAccountIdInput(e.target.value)}
                placeholder="MT5 Account ID"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Portal PIN</label>
              <input
                type="password"
                value={userPinInput}
                onChange={(e) => setUserPinInput(e.target.value)}
                placeholder="Portal PIN"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">License Key</label>
              <input
                type="text"
                value={licenseKeyInput}
                onChange={(e) => setLicenseKeyInput(e.target.value.toUpperCase())}
                placeholder="AEGIS-PRO-XXXX-XXXX"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
              {licenseError && <p className="text-xs text-rose-400 mt-1">{licenseError}</p>}
              <button
                type="button"
                onClick={openRecoveryModal}
                className="text-xs text-cyan-400 hover:text-cyan-300 mt-1 underline"
              >
                Forgot Key? Recover via Email
              </button>
            </div>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm">
            Unlock Portal
          </button>
        </form>

        {/* License Recovery Modal */}
        {showRecoveryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={closeRecoveryModal} />
            <div className="relative z-10 w-full max-w-md p-6 rounded-2xl border border-slate-800 bg-slate-900/95 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Recover License Key</h3>
                <button
                  onClick={closeRecoveryModal}
                  className="text-slate-400 hover:text-slate-200 text-2xl font-bold"
                >
                  ×
                </button>
              </div>
              <p className="text-sm text-slate-400">
                Enter the email address used for your Paystack purchase. We'll send your license key to that email.
              </p>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={recoveryEmail}
                    onChange={(e) => setRecoveryEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                    autoFocus
                  />
                </div>
                {recoveryStatus && (
                  <p className={`text-xs ${recoveryStatus.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {recoveryStatus.message}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleForgotKey}
                    disabled={!recoveryEmail || recoveryStatus?.success}
                    className="flex-1 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm disabled:opacity-40"
                  >
                    Recover Key
                  </button>
                  <button
                    onClick={closeRecoveryModal}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        </div>
      </main>
    );

  // Main dashboard view (when authenticated)
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-12 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-6 z-10 relative">
        {/* Remote Command Center - Prominent at Top */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => sendRemoteCommand("START")}
              disabled={isRunning}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-extrabold text-xs uppercase tracking-wider transition"
            >
              ▶ Start Bot
            </button>
            <button
              onClick={() => sendRemoteCommand("STOP")}
              disabled={!isRunning}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-white font-extrabold text-xs uppercase tracking-wider transition"
            >
              ■ Stop Bot
            </button>
            {cmdPending && <span className="text-xs text-cyan-400 font-mono ml-2">{cmdPending}</span>}
          </div>

          {/* Remote Strategy Mode Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">Mode:</span>
            {["SCALP", "SWING", "BOTH"].map((m) => (
              <button
                key={m}
                onClick={() => sendRemoteCommand("SET_MODE", m)}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  activeMode === m
                    ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Portal Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-900 pb-6 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Aegis Operations Portal</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Owner: <span className="text-cyan-400 font-semibold">{ownerName}</span> • MT5 ID: <span className="font-mono text-slate-300">{accountIdDisplay}</span>
            </p>
            <button
              onClick={handleLogout}
              className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Logout / Switch Account</span>
            </button>
          </div>
        </div>

        {/* Dynamic Holiday Banner */}
        {holidayAlert && (
          <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400 text-xs font-semibold flex items-center gap-3 backdrop-blur-md">
            <span className="text-base">📅</span>
            <div>
              <span className="uppercase tracking-wider font-black mr-2">[RISKGATE NOTICE]:</span>
              <span className="font-medium text-slate-200">{holidayAlert}</span>
            </div>
          </div>
        )}

        {/* Forex & Metals Symbol Selector */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-900 bg-slate-900/20 backdrop-blur-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Active Trading Instruments ({activeList.length} Selected)
              </div>
              <div className="text-xs text-slate-500">
                Tap any pair from your phone or desktop to update live scanning.
              </div>
            </div>

            <button
              onClick={async () => {
                await fetch('/api/metrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'x-license-key': licenseKey, 'x-user-pin': userPin },
                  body: JSON.stringify({ active_symbols: DEFAULT_MAIN_4, user_updated_symbols: true })
                });
              }}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 transition"
            >
              Reset to Main 4
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {availableList.map((sym: string) => {
              const isSelected = activeList.includes(sym);

              const toggleSymbol = async () => {
                const updated = isSelected
                  ? activeList.filter((s) => s !== sym)
                  : [...activeList, sym];
                if (updated.length === 0) return;

                await fetch('/api/metrics', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json', 'x-license-key': licenseKey, 'x-user-pin': userPin },
                  body: JSON.stringify({ active_symbols: updated, user_updated_symbols: true })
                });
              };

              return (
                <button
                  key={sym}
                  onClick={toggleSymbol}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition border ${
                    isSelected
                      ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {sym}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dashboard Components */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <DashboardCards telemetry={telemetry} />
            <EquityCurve data={chartData} />
            <SignalFeed initialSignals={signals} />
          </div>
          <div className="space-y-6">
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 bg-slate-900/20 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Signal Feed</h3>
              <SignalFeed initialSignals={signals} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
}