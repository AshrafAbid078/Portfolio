import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "link" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

    const variantStyles = {
      primary:
        "bg-accent text-accent-fg hover:opacity-90 shadow-sm",
      secondary:
        "bg-surface text-text border border-border hover:bg-bg-subtle hover:border-text-muted/30 shadow-sm",
      outline:
        "bg-surface text-text border border-border hover:bg-bg-subtle hover:border-text-muted/30 shadow-sm",
      ghost:
        "bg-transparent text-text hover:bg-bg-subtle",
      link:
        "bg-transparent text-accent hover:underline p-0 h-auto font-normal",
      danger:
        "bg-danger text-white hover:opacity-90 shadow-sm",
    };

    const sizeStyles = {
      sm: "h-8 px-3 text-xs rounded-chip gap-1.5",
      md: "h-10 px-4 text-sm rounded-chip gap-2",
      lg: "h-12 px-6 text-base rounded-chip gap-2.5",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={twMerge(
          clsx(
            baseStyles,
            variantStyles[variant],
            variant !== "link" && sizeStyles[size],
            className
          )
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

