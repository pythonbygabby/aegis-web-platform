import { ButtonHTMLAttributes, forwardRef } from "react";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ children, loading, className = "", disabled, ...props }, ref) => {
    return (
      <button ref={ref} className={`relative inline-flex items-center justify-center font-bold px-4 py-2 text-sm bg-cyan-500/90 hover:bg-cyan-400 text-slate-950 rounded-xl transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${className}`} disabled={disabled || loading} {...props}>
        {loading && <span className="animate-spin h-4 w-4 mr-2 border-2 border-slate-950 border-t-transparent rounded-full" />}
        {children}
      </button>
    );
  }
);
GlassButton.displayName = "GlassButton";
