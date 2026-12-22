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

const CURRENCY_SYMBOLS: Record<string, string> = {
  NGN: '₦',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

function resolveSymbol(currency?: string, currencySymbol?: string): string {
  const provided = String(currencySymbol || '').trim();
  if (provided) return provided;
  const code = String(currency || '').trim().toUpperCase();
  if (!code) return '$';
  return CURRENCY_SYMBOLS[code] || code;
}

function formatCurrency(amount: number, symbol: string): string {
  const value = Number(amount || 0);
  const sign = value < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPnL(amount: number, symbol: string): string {
  const value = Number(amount || 0);
  const prefix = value >= 0 ? '+' : '-';
  return `${prefix}${symbol}${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface OpenPosition {
  ticket: number | string;
  symbol: string;
  type: string;
  volume: number;
  open_price: number;
  current_price: number;
  profit: number;
}

interface DashboardCardsProps {
  telemetry?: {
    balance: number;
    equity: number;
    margin?: number;
    free_margin?: number;
    open_pnl: number;
    floating_pnl?: number;
    active_positions?: number;
    open_positions?: OpenPosition[] | number;
    win_rate: number;
    profit_factor: number;
    account_currency?: string;
    currency_symbol?: string;
  };
}

export function DashboardCards({ telemetry }: DashboardCardsProps) {
  const balance = telemetry?.balance ?? 10000.00;
  const equity = telemetry?.equity ?? 10000.00;
  const margin = telemetry?.margin ?? 0.00;
  const freeMargin = telemetry?.free_margin ?? 0.00;
  const openPnl = telemetry?.floating_pnl ?? telemetry?.open_pnl ?? 0.00;
  const openPositionsCount = telemetry?.active_positions ?? (
    Array.isArray(telemetry?.open_positions)
      ? telemetry.open_positions.length
      : Number(telemetry?.open_positions ?? 0)
  );
  const winRate = telemetry?.win_rate ?? 0.0;
  const profitFactor = telemetry?.profit_factor ?? 0.00;
  const currencySymbol = resolveSymbol(telemetry?.account_currency, telemetry?.currency_symbol);

  const pnlTrend = openPnl > 0 ? "up" : openPnl < 0 ? "down" : "neutral";
  const pnlFormatted = formatPnL(openPnl, currencySymbol);

  const metrics = [
    { label: "Account Balance", value: formatCurrency(balance, currencySymbol), trend: "neutral" as const },
    { label: "Equity", value: formatCurrency(equity, currencySymbol), trend: equity >= balance ? "up" as const : "down" as const },
    { label: "Margin", value: formatCurrency(margin, currencySymbol), trend: "neutral" as const },
    { label: "Free Margin", value: formatCurrency(freeMargin, currencySymbol), trend: "neutral" as const },
    { label: "Live Open P&L", value: pnlFormatted, trend: pnlTrend as "up" | "down" | "neutral" },
    { label: "Active Positions", value: String(openPositionsCount), trend: "neutral" as const },
    { label: "ML Win Rate", value: `${Number(winRate).toFixed(1)}%`, trend: winRate >= 50 ? "up" as const : "neutral" as const },
    { label: "Profit Factor", value: Number(profitFactor).toFixed(2), trend: profitFactor >= 1.5 ? "up" as const : "neutral" as const },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {metrics.map((m, i) => <MetricCard key={i} {...m} />)}
    </div>
  );
}
