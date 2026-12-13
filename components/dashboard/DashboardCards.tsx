import { GlassCard } from "@/components/ui/GlassCard";

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  trend?: "up" | "down" | "neutral";
}

export function MetricCard({ label, value, change, trend = "neutral" }: MetricCardProps) {
  return (
    <GlassCard className="border-slate-900 bg-slate-900/20 min-w-0 overflow-hidden">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</div>
      <div className="text-xl sm:text-2xl xl:text-3xl font-bold tabular-nums tracking-tight truncate text-white">{value}</div>
      {change !== undefined && (
        <div className={`text-xs font-bold mt-2 ${trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-slate-400"}`}>
          {trend === "up" ? "▲" : trend === "down" ? "▼" : "●"} {Math.abs(change).toFixed(2)}%
        </div>
      )}
    </GlassCard>
  );
}

// Helper function to format currency with Intl.NumberFormat
function formatCurrency(amount: number, currency: string = "USD"): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Fallback for unsupported currencies (like NGN)
    const symbols: Record<string, string> = {
      'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥',
      'AUD': 'A$', 'CAD': 'C$', 'CHF': 'CHF', 'NZD': 'NZ$',
      'SGD': 'S$', 'HKD': 'HK$', 'ZAR': 'R', 'NGN': '₦'
    };
    const symbol = symbols[currency] || currency;
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

function formatPnL(amount: number, currency: string = "USD"): string {
  const prefix = amount >= 0 ? "+" : "";
  try {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount));
    return `${prefix}${formatted}`;
  } catch {
    const symbols: Record<string, string> = {
      'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥',
      'AUD': 'A$', 'CAD': 'C$', 'CHF': 'CHF', 'NZD': 'NZ$',
      'SGD': 'S$', 'HKD': 'HK$', 'ZAR': 'R', 'NGN': '₦'
    };
    const symbol = symbols[currency] || currency;
    return `${prefix}${symbol}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

interface DashboardCardsProps {
  telemetry?: {
    balance: number;
    equity: number;
    open_pnl: number;
    open_positions: number;
    win_rate: number;
    profit_factor: number;
    account_currency?: string;
  };
}

export function DashboardCards({ telemetry }: DashboardCardsProps) {
  const balance = telemetry?.balance ?? 10000.00;
  const equity = telemetry?.equity ?? 10000.00;
  const openPnl = telemetry?.open_pnl ?? 0.00;
  const openPositions = telemetry?.open_positions ?? 0;
  const winRate = telemetry?.win_rate ?? 0.0;
  const profitFactor = telemetry?.profit_factor ?? 0.00;
  const accountCurrency = telemetry?.account_currency ?? "USD";

  const pnlTrend = openPnl > 0 ? "up" : openPnl < 0 ? "down" : "neutral";
  const pnlFormatted = formatPnL(openPnl, accountCurrency);

  const metrics = [
    { label: "Account Balance", value: formatCurrency(balance, accountCurrency), trend: "neutral" as const },
    { label: "Equity Margin", value: formatCurrency(equity, accountCurrency), trend: equity >= balance ? "up" as const : "down" as const },
    { label: "Live Open P&L", value: pnlFormatted, trend: pnlTrend as "up" | "down" | "neutral" },
    { label: "Active Positions", value: String(openPositions), trend: "neutral" as const },
    { label: "ML Win Rate", value: `${winRate.toFixed(1)}%`, trend: winRate >= 50 ? "up" as const : "neutral" as const },
    { label: "Profit Factor", value: profitFactor.toFixed(2), trend: profitFactor >= 1.5 ? "up" as const : "neutral" as const },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
      {metrics.map((m, i) => <MetricCard key={i} {...m} />)}
    </div>
  );
}
