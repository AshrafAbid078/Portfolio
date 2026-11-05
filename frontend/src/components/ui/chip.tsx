import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  active?: boolean;
}

export const Chip: React.FC<ChipProps> = ({
  className,
  active = false,
  children,
  ...props
}) => {
  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center px-2.5 py-1 text-xs font-mono rounded-chip border transition-colors",
          active
            ? "bg-accent/15 text-accent border-accent/30 font-semibold"
            : "bg-bg-subtle text-text-muted border-border hover:border-text-muted/40",
          className
        )
      )}
      {...props}
    >
      {children}
    </span>
  );
};

