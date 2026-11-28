import { GlassCard } from "@/components/ui/GlassCard";

interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  trend?: "up" | "down" | "neutral";
}

export function MetricCard({ label, value, change, trend = "neutral" }: MetricCardProps) {
  return (
    <GlassCard className="border-slate-900 bg-slate-900/20">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</div>
      <div className="text-2xl font-mono font-black text-white">{value}</div>
      {change !== undefined && (
        <div className={`text-xs font-bold mt-2 ${trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-slate-400"}`}>
          {trend === "up" ? "▲" : trend === "down" ? "▼" : "●"} {Math.abs(change).toFixed(2)}%
        </div>
      )}
    </GlassCard>
  );
}

interface DashboardCardsProps {
  telemetry?: {
    balance: number;
    equity: number;
    open_pnl: number;
    open_positions: number;
    win_rate: number;
    profit_factor: number;
  };
}

export function DashboardCards({ telemetry }: DashboardCardsProps) {
  const balance = telemetry?.balance ?? 10000.00;
  const equity = telemetry?.equity ?? 10000.00;
  const openPnl = telemetry?.open_pnl ?? 0.00;
  const openPositions = telemetry?.open_positions ?? 0;
  const winRate = telemetry?.win_rate ?? 0.0;
  const profitFactor = telemetry?.profit_factor ?? 0.00;

  const pnlTrend = openPnl > 0 ? "up" : openPnl < 0 ? "down" : "neutral";
  const pnlFormatted = `${openPnl >= 0 ? "+" : ""}$${openPnl.toFixed(2)}`;

  const metrics = [
    { label: "Account Balance", value: `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, trend: "neutral" as const },
    { label: "Equity Margin", value: `$${equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, trend: equity >= balance ? "up" as const : "down" as const },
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
