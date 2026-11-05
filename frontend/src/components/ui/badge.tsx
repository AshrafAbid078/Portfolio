import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "live" | "in_progress" | "archived" | "neutral" | "accent";
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "neutral",
  dot = false,
  children,
  ...props
}) => {
  const variantStyles = {
    live: "bg-success/10 text-success border-success/20",
    in_progress: "bg-warning/10 text-warning border-warning/20",
    archived: "bg-text-muted/10 text-text-muted border-border",
    neutral: "bg-bg-subtle text-text border-border",
    accent: "bg-accent/10 text-accent border-accent/20",
  };

  const dotColors = {
    live: "bg-success",
    in_progress: "bg-warning",
    archived: "bg-text-muted",
    neutral: "bg-text-muted",
    accent: "bg-accent",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-badge border",
          variantStyles[variant],
          className
        )
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex h-2 w-2">
          {variant === "live" && (
            <span
              className={clsx(
                "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                dotColors[variant]
              )}
            />
          )}
          <span
            className={clsx("relative inline-flex rounded-full h-2 w-2", dotColors[variant])}
          />
        </span>
      )}
      {children}
    </span>
  );
};

