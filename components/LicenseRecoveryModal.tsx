"use client";

import React, { useState } from 'react';

interface LicenseRecoveryModalProps {
  onRecovered: (key: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function LicenseRecoveryModal({ onRecovered, isOpen, onClose }: LicenseRecoveryModalProps) {
  const [email, setEmail] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('');
  const [recoveredKey, setRecoveredKey] = useState<string>('');
  const [tier, setTier] = useState<string>('');

  const handleRecover = async () => {
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('Searching for your license key...');

    try {
      const res = await fetch(`/api/license?email=${encodeURIComponent(email.trim())}`);
      const data = await res.json();

      if (data.success && (data.license_key || data.keys?.[0])) {
        const key = data.license_key || data.keys[0];
        setRecoveredKey(key);
        setTier(data.tier || 'PRO');
        setStatus('success');
        setMessage('License key recovered successfully!');

        // Call the callback to autofill the key
        onRecovered(key);
      } else {
        setStatus('error');
        setMessage(data.error || 'No active license found for that email. Please check the exact email used at Selar checkout.');
      }
    } catch (err) {
      console.error('License recovery error:', err);
      setStatus('error');
      setMessage('Failed to recover license. Please check your connection and try again.');
    }
  };

  const handleCopy = () => {
    if (recoveredKey) {
      navigator.clipboard.writeText(recoveredKey);
      setMessage('License key copied to clipboard!');
    }
  };

  const handleReset = () => {
    setEmail('');
    setStatus('idle');
    setMessage('');
    setRecoveredKey('');
    setTier('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md p-6 rounded-2xl border border-slate-800 bg-slate-900/95 backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Recover License Key</h3>
          <button
            onClick={() => { handleReset(); onClose(); }}
            className="text-slate-400 hover:text-slate-200 text-2xl font-bold"
          >
            ×
          </button>
        </div>
        <p className="text-sm text-slate-400">
          Enter the email address used for your Selar purchase. We'll send your license key to that email.
        </p>

        {status === 'idle' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100"
                autoFocus
              />
            </div>
            <button
              onClick={handleRecover}
              className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-sm transition"
            >
              Find My License Key
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="p-4 rounded-xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400 text-center">
            <span className="text-sm">🔄 {message}</span>
          </div>
        )}

        {status === 'error' && (
          <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 text-sm text-center">
            {message}
            <button
              onClick={handleReset}
              className="mt-2 w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition"
            >
              Try Again
            </button>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-3">
            <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-base">✅</span>
                <span className="font-bold text-emerald-300">License Key Recovered!</span>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-400">Your license key:</p>
                <div className="flex gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-emerald-300 text-center">
                    {recoveredKey}
                  </div>
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition"
                  >
                    Copy &amp; Autofill
                  </button>
                </div>
                <p className="text-xs text-slate-500">Paste this key into the License Key field or click "Copy &amp; Autofill".</p>
              </div>
              <div className="text-xs text-slate-500">
                Tier: <span className="font-semibold text-emerald-300">{tier}</span>
              </div>
            </div>
            <button
              onClick={() => { handleReset(); onClose(); }}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}