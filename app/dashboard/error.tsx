"use client";

import { useEffect, useState } from 'react';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [errorDetails, setErrorDetails] = useState<string>('');

  useEffect(() => {
    // Capture error details for display
    setErrorDetails(
      `${error.name}: ${error.message}\n\nStack:\n${error.stack || 'No stack trace available'}`
    );

    // Log error to console for debugging
    console.error('[DASHBOARD ERROR]', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      digest: error.digest,
    });
  }, [error]);

  const handleReset = () => {
    // Clear all AEGIS-related localStorage items
    const keysToRemove = [
      'aegis_account_id',
      'aegis_user_pin',
      'aegis_license_key',
      'aegis-theme',
      'aegis-settings',
    ];

    keysToRemove.forEach(key => {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.warn(`Failed to remove ${key} from localStorage:`, e);
      }
    });

    // Call the reset function to trigger Next.js error boundary reset
    reset();
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl p-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 space-y-6">
        {/* Error Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-rose-400">Dashboard Error</h2>
            <p className="text-sm text-slate-400">Something went wrong loading the dashboard</p>
          </div>
        </div>

        {/* Error Details */}
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Error Details</h3>
          <pre className="text-xs font-mono text-slate-300 bg-slate-950 p-3 rounded-lg overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap">
            {errorDetails || 'No error details available'}
          </pre>
        </div>

        {/* Error Digest (for debugging) */}
        {error.digest && (
          <div className="p-3 rounded-lg border border-slate-800 bg-slate-900/50">
            <span className="text-xs text-slate-400 font-mono">
              Digest: {error.digest}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={handleReset}
            className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition disabled:opacity-40"
          >
            🔄 Reset Session & Reload
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition"
          >
            🔁 Hard Reload Page
          </button>
        </div>

        {/* Helpful Info */}
        <div className="p-3 rounded-lg border border-slate-800 bg-slate-900/30 text-xs text-slate-500 space-y-1">
          <p><strong>What happened?</strong> An unexpected error occurred while loading the dashboard components.</p>
          <p><strong>What does "Reset Session &amp; Reload" do?</strong> Clears stored credentials (Account ID, PIN, License Key) and reloads the page to start fresh.</p>
          <p><strong>Still having issues?</strong> Check the browser console (F12) for more details, or contact support with the error digest above.</p>
        </div>
      </div>
    </main>
  );
}