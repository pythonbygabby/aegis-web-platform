"use client";

import React, { useState, useEffect, useRef } from 'react';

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
  const emailInputRef = useRef<HTMLInputElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Focus management when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      document.body.style.overflow = 'hidden';
      setTimeout(() => emailInputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
      previousActiveElement.current?.focus();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        handleReset();
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
      setTimeout(() => setMessage('License key recovered successfully!'), 2000);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md p-6 rounded-2xl border border-slate-800 bg-[var(--bg-elevated)] backdrop-blur-md space-y-5 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.08)] animate-in zoom-in-95 fade-in duration-150">
        <div className="flex items-center justify-between">
          <h3 id="modal-title" className="text-lg font-bold text-balance">Recover License Key</h3>
          <button
            onClick={() => { handleReset(); onClose(); }}
            className="text-slate-400 hover:text-cyan-400 text-2xl font-bold transition-colors p-1 rounded-lg hover:bg-slate-800/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        <p className="text-sm text-slate-400 leading-relaxed">
          Enter the email address used for your Selar purchase. We'll send your license key to that email.
        </p>

        {status === 'idle' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="recovery-email" className="block text-xs text-slate-400 mb-1">Email Address</label>
              <input
                id="recovery-email"
                ref={emailInputRef}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="email"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/30 focus:border-cyan-500 text-sm text-slate-100 transition-[border-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                onKeyDown={(e) => e.key === 'Enter' && handleRecover()}
              />
            </div>
            <button
              onClick={handleRecover}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-[0_4px_14px_-4px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Find My License Key
            </button>
          </div>
        )}

        {status === 'loading' && (
          <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-center" role="status" aria-live="polite">
            <span className="text-sm flex items-center justify-center gap-2">
              <svg className="w-4 h-4 animate-spin shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {message}
            </span>
          </div>
        )}

        {status === 'error' && (
          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 text-sm text-center space-y-3" role="alert">
            <p>{message}</p>
            <button
              onClick={handleReset}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-800 hover:border-cyan-500/30 text-slate-300 font-bold text-sm shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Try Again
            </button>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 space-y-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="font-bold text-emerald-300">License Key Recovered!</span>
              </div>
              <div className="space-y-3">
                <p className="text-xs text-slate-400">Your license key:</p>
                <div className="flex gap-2">
                  <div className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-emerald-300 text-center select-all" role="textbox" aria-readonly="true" aria-label="Recovered license key">
                    {recoveredKey}
                  </div>
                  <button
                    onClick={handleCopy}
                    className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-[0_2px_8px_-2px_rgba(6,182,212,0.35),inset_0_1px_0_0_rgba(255,255,255,0.15)] transition-[transform,box-shadow] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
                  >
                    Copy &amp; Autofill
                  </button>
                </div>
                <p className="text-xs text-slate-500">Paste this key into the License Key field or click "Copy &amp; Autofill".</p>
              </div>
              <div className="text-xs text-slate-500 flex items-center justify-center gap-1">
                <span>Tier:</span>
                <span className="font-semibold text-emerald-300">{tier}</span>
              </div>
            </div>
            <button
              onClick={() => { handleReset(); onClose(); }}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-800 hover:border-cyan-500/30 text-slate-300 font-bold text-sm shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}