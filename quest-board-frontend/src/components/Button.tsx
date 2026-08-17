import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-bronze text-charcoal-950 border border-bronze hover:bg-bronze-light hover:border-bronze-light active:bg-bronze-dark disabled:bg-bronze/40 disabled:border-bronze/40",
  secondary:
    "bg-charcoal-700 text-ink border border-parchment-400/20 hover:border-bronze/50 hover:bg-charcoal-600 active:bg-charcoal-800",
  ghost:
    "bg-transparent text-ink-dim border border-transparent hover:text-ink hover:bg-charcoal-700/60",
  danger:
    "bg-transparent text-crimson-light border border-crimson/40 hover:bg-crimson/10 hover:border-crimson active:bg-crimson/20",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5 gap-1.5",
  md: "text-sm px-4 py-2.5 gap-2",
  lg: "text-sm px-6 py-3.5 gap-2 tracking-wide",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, fullWidth, className = "", children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center rounded-sm font-medium uppercase tracking-wider transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
        {...props}
      >
        {loading && <Loader2 size={14} className="animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
