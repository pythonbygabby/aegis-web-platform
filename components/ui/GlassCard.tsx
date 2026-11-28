import { ReactNode } from "react";

export function GlassCard({ children, className = "", onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 transition-all duration-300 ${onClick ? "cursor-pointer hover:bg-white/10" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
