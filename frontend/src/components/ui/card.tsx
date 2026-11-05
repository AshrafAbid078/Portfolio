import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverable = false,
  children,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          "rounded-card bg-surface border border-border p-6 transition-all duration-200",
          hoverable &&
            "hover:-translate-y-0.5 hover:border-text-muted/40 hover:shadow-soft cursor-pointer",
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};

