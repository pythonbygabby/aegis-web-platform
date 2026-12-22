"use client";

import React, { useEffect, useState, useCallback } from 'react';
import { DashboardCards } from '@/components/dashboard/DashboardCards';
import { EquityCurve } from '@/components/charts/EquityCurve';
import { SignalFeed } from '@/components/trading/SignalFeed';
import { LicenseRecoveryModal } from '@/components/LicenseRecoveryModal';

const DEFAULT_MAIN_4 = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"];

const DEFAULT_FOREX_METALS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD",
  "AUDUSD", "USDCAD", "USDCHF", "NZDUSD",
  "EURGBP", "EURJPY", "GBPJPY", "AUDJPY", "CADJPY", "CHFJPY",
  "EURAUD", "EURCAD", "EURCHF", "GBPAUD", "GBPCAD", "GBPCHF",
  "XAGUSD"
];

const MASTER_ACCOUNT_ID = '10012924517';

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
  const [commandLoading, setCommandLoading] = useState<boolean>(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState<boolean>(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState<{ licenseKey: string; tier: string } | null>(null);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState<boolean>(false);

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
        setLicenseKeyInput(licenseKey);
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
    if (accountId === MASTER_ACCOUNT_ID) return true;
    if (!licenseKey || licenseKey.trim() === '') return false;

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

    const licenseValid = await validateLicense(accountIdInput.trim(), licenseKeyInput.trim());

    if (!licenseValid) {
      setLicenseError("Invalid or missing license key. Master account (10012924517) bypasses this check.");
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

  const fetchLiveMetrics = useCallback(async () => {
    if (!licenseKey) return;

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
  }, [userPin, licenseKey, accountId]);

  useEffect(() => {
    fetchLiveMetrics();
    const interval = setInterval(fetchLiveMetrics, 800);
    return () => clearInterval(interval);
  }, [fetchLiveMetrics]);

  const sendRemoteCommand = async (action: "START" | "STOP" | "SET_MODE", mode?: string) => {
    setCommandLoading(true);
    setCmdPending(action === "SET_MODE" ? `Switching to ${mode}...` : `${action} command sent...`);

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-user-pin': userPin,
      'x-license-key': licenseKey,
      'x-account-id': accountId
    };

    try {
      await fetch('/api/metrics', {
        method: 'POST',
        headers,
        body: JSON.stringify({ remote_command: { action, mode } })
      });
    } finally {
      setCommandLoading(false);
      // Clear pending message after a short delay
      setTimeout(() => setCmdPending(""), 3000);
    }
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

  if (authError || !licenseKey) {
    return (
      <main className="min-h-screen bg-[var(--bg-base)] text-slate-100 flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-4">
          {paymentConfirmed && (
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 space-y-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="font-bold text-emerald-300">Payment Confirmed!</span>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-400">Your license key has been verified and is ready to use.</p>
                <div className="flex gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-emerald-300 text-center select-all" role="textbox" aria-readonly="true">
                    {paymentConfirmed.licenseKey}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(paymentConfirmed.licenseKey);
                      setCmdPending('Copied!');
                      setTimeout(() => setCmdPending(''), 2000);
                    }}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-[0_2px_8px_-2px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                  >
                    Copy Key
                  </button>
                </div>
                <p className="text-xs text-slate-500">Paste this key into your desktop <code className="font-mono">AEGIS_LAUNCHER.py</code> app</p>
              </div>
            </div>
          )}
          {isVerifyingPayment && (
            <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-center">
              <span className="text-sm flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Verifying payment...
              </span>
            </div>
          )}
          <form
            onSubmit={handleLogin}
            className="w-full max-w-sm p-6 rounded-2xl border border-slate-800 bg-[var(--bg-elevated)] backdrop-blur-md space-y-5"
            noValidate
          >
            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold">Aegis Mobile Vault</h2>
              <p className="text-xs text-slate-400">Enter your MT5 Account ID, Portal PIN, and License Key to unlock remote controls.</p>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="account-id" className="block text-xs text-slate-400 mb-1">MT5 Account ID</label>
                <input
                  id="account-id"
                  type="text"
                  value={accountIdInput}
                  onChange={(e) => setAccountIdInput(e.target.value)}
                  placeholder="MT5 Account ID"
                  autoComplete="username"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/30 focus:border-cyan-500 text-sm text-slate-100 transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                  inputMode="numeric"
                />
              </div>
              <div>
                <label htmlFor="portal-pin" className="block text-xs text-slate-400 mb-1">Portal PIN</label>
                <input
                  id="portal-pin"
                  type="password"
                  value={userPinInput}
                  onChange={(e) => setUserPinInput(e.target.value)}
                  placeholder="Portal PIN"
                  autoComplete="current-password"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/30 focus:border-cyan-500 text-sm text-slate-100 transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                />
              </div>
              <div>
                <label htmlFor="license-key" className="block text-xs text-slate-400 mb-1">License Key</label>
                <input
                  id="license-key"
                  type="text"
                  value={licenseKeyInput}
                  onChange={(e) => setLicenseKeyInput(e.target.value.toUpperCase())}
                  placeholder="AEGIS-PRO-XXXX-XXXX"
                  autoComplete="off"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/30 focus:border-cyan-500 text-sm text-slate-100 transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                />
                {licenseError && <p className="text-xs text-rose-400 mt-1" role="alert">{licenseError}</p>}
                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(true)}
                  className="mt-2 text-xs text-cyan-400 hover:text-cyan-300 underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] rounded"
                >
                  Forgot License Key? Recover via Email
                </button>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-[0_4px_14px_-4px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Unlock Portal
            </button>
          </form>

          <LicenseRecoveryModal
            isOpen={showRecoveryModal}
            onClose={() => setShowRecoveryModal(false)}
            onRecovered={(key) => setLicenseKeyInput(key)}
          />
        </div>
      </main>
    );
  }

  const chartData = telemetry?.equity_history?.length
    ? telemetry.equity_history
    : [{ time: "Live", equity: 0 }];

  const signals = telemetry?.recent_signals || [];
  const activeList: string[] = telemetry?.active_symbols || DEFAULT_MAIN_4;
  const availableList: string[] = telemetry?.available_symbols || DEFAULT_FOREX_METALS;
  const isRunning = Boolean(telemetry?.is_running);
  const activeMode = telemetry?.active_mode || "SCALP";
  const openPositions: Array<{
    ticket: number | string;
    symbol: string;
    type: string;
    volume: number;
    open_price: number;
    current_price: number;
    profit: number;
  }> = Array.isArray(telemetry?.open_positions) ? telemetry.open_positions : [];
  const activePositions = Number(telemetry?.active_positions ?? openPositions.length ?? 0);
  const openPnl = Number(telemetry?.open_pnl ?? 0);
  const floatingPnl = Number(telemetry?.floating_pnl ?? openPnl ?? 0);
  const winRate = Number(telemetry?.win_rate ?? 0);
  const profitFactor = Number(telemetry?.profit_factor ?? 0);
  const accountCurrency = String(telemetry?.account_currency || "USD").trim().toUpperCase() || "USD";
  const currencySymbol = String(
    telemetry?.currency_symbol ||
    (accountCurrency === "NGN" ? "₦" :
      accountCurrency === "EUR" ? "€" :
      accountCurrency === "GBP" ? "£" :
      accountCurrency === "USD" ? "$" : accountCurrency)
  );
  const formatMoney = (value: number) => {
    const amount = Number(value || 0);
    return `${amount < 0 ? "-" : ""}${currencySymbol}${Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <main className="min-h-screen bg-[var(--bg-base)] text-slate-100 p-4 sm:p-6 md:p-12 relative overflow-hidden">
      <div className="absolute -top-40 -left-40 w-[380px] h-[380px] bg-cyan-500/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-6 z-10 relative">
        {/* Remote Command Center - Prominent at Top */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/30 bg-[var(--bg-elevated)] backdrop-blur-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Bot controls">
            <button
              onClick={() => sendRemoteCommand("START")}
              disabled={isRunning}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_2px_8px_-2px_rgba(0,212,126,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              aria-pressed={isRunning}
            >
              ▶ Start Bot
            </button>
            <button
              onClick={() => sendRemoteCommand("STOP")}
              disabled={commandLoading}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs uppercase tracking-wider shadow-[0_2px_8px_-2px_rgba(255,62,62,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              aria-pressed={!isRunning}
            >
              ■ Stop Bot
            </button>
            {cmdPending && (
              <span className="text-xs text-cyan-400 font-mono ml-2 flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/10 border border-cyan-500/20" aria-live="polite">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" aria-hidden="true" />
                Command queued: {cmdPending.replace(" command sent...", "").replace("...", "")}
              </span>
            )}
          </div>

          {/* Remote Strategy Mode Switcher */}
          <div className="flex items-center gap-2" role="group" aria-label="Strategy mode">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">Mode:</span>
            {["SCALP", "SWING", "BOTH"].map((m) => (
              <button
                key={m}
                onClick={() => sendRemoteCommand("SET_MODE", m)}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-bold border shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-[transform,box-shadow,border-color,background-color] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] ${
                  activeMode === m
                    ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-cyan-500/30"
                }`}
                aria-pressed={activeMode === m}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Portal Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-900/50 pb-6 gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tighter text-balance">Aegis Operations Portal</h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 truncate">
              Owner: <span className="text-cyan-400 font-semibold">{telemetry?.owner_name || telemetry?.account_name || "Active Trader"}</span> • MT5 ID: <span className="font-mono text-slate-300">{telemetry?.mt5_id || "Not Connected"}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4 sm:mt-0">
              <a
                href="https://drive.google.com/file/d/1fps5EwvKmqFHLj1Jd-6krTA_Qq3Oqg9r/view"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-800 hover:border-cyan-500/30 text-cyan-400 text-xs font-bold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span className="hidden sm:inline">Download AEGIS.exe</span>
              </a>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-800 hover:border-cyan-500/30 text-slate-300 text-xs font-bold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">Logout / Switch Account</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Holiday Banner */}
        {telemetry?.holiday_alert && (
          <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-400 text-xs font-semibold flex items-center gap-3 backdrop-blur-md transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]" role="alert">
            <span className="text-base shrink-0" aria-hidden="true">📅</span>
            <div>
              <span className="uppercase tracking-wider font-black mr-2">[RISKGATE NOTICE]:</span>
              <span className="font-medium text-slate-200">{telemetry.holiday_alert}</span>
            </div>
          </div>
        )}

        {/* Forex & Metals Symbol Selector */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-900/50 hover:border-cyan-500/30 bg-[var(--bg-elevated)] backdrop-blur-md space-y-4 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-300 truncate">
                Active Trading Instruments ({activeList.length} Selected)
              </div>
              <div className="text-xs text-slate-500 truncate">
                Tap any pair to update live scanning.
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
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-xs font-semibold text-slate-300 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Reset to Main 4
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Trading symbols">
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-[transform,box-shadow,border-color,background-color] duration-150 active:scale-[0.98] border min-w-[3.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)] ${
                    isSelected
                      ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-cyan-500/30"
                  }`}
                  aria-pressed={isSelected}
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
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/30 bg-[var(--bg-elevated)] backdrop-blur-md space-y-4 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Live Open Positions ({activePositions})
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span>
                    Floating P&amp;L: <span className={floatingPnl >= 0 ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                      {floatingPnl >= 0 ? "+" : ""}{formatMoney(floatingPnl)}
                    </span>
                  </span>
                  <span>Win Rate: <span className="text-slate-200 font-semibold">{winRate.toFixed(1)}%</span></span>
                  <span>Profit Factor: <span className="text-slate-200 font-semibold">{profitFactor.toFixed(2)}</span></span>
                  <span>Currency: <span className="text-slate-200 font-semibold">{accountCurrency} ({currencySymbol})</span></span>
                </div>
              </div>
              {openPositions.length === 0 ? (
                <p className="text-xs text-slate-500 py-3">No open positions</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-slate-500 uppercase">
                      <tr>
                        <th className="py-2 pr-3">Ticket</th>
                        <th className="py-2 pr-3">Symbol</th>
                        <th className="py-2 pr-3">Side</th>
                        <th className="py-2 pr-3">Volume</th>
                        <th className="py-2 pr-3">Open</th>
                        <th className="py-2 pr-3">Current</th>
                        <th className="py-2">Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {openPositions.map((pos, index) => (
                        <tr key={`${pos.ticket}-${index}`} className="border-t border-slate-900">
                          <td className="py-2 pr-3 font-mono text-slate-400">{pos.ticket}</td>
                          <td className="py-2 pr-3 font-bold text-slate-200">{pos.symbol}</td>
                          <td className={`py-2 pr-3 font-bold ${pos.type === "BUY" ? "text-emerald-400" : "text-rose-400"}`}>{pos.type}</td>
                          <td className="py-2 pr-3 text-slate-300">{Number(pos.volume).toFixed(2)}</td>
                          <td className="py-2 pr-3 font-mono text-slate-300">{Number(pos.open_price).toFixed(5)}</td>
                          <td className="py-2 pr-3 font-mono text-slate-300">{Number(pos.current_price).toFixed(5)}</td>
                          <td className={`py-2 font-mono font-bold ${Number(pos.profit) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {Number(pos.profit) >= 0 ? "+" : ""}{formatMoney(Number(pos.profit))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <EquityCurve data={chartData} />
            <SignalFeed initialSignals={signals} />
          </div>
          <div className="space-y-6">
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/30 bg-[var(--bg-elevated)] backdrop-blur-md space-y-4 transition-all duration-150 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Signal Feed</h3>
              <SignalFeed initialSignals={signals} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}