import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface SectionHeadingProps extends React.HTMLAttributes<HTMLDivElement> {
  badge?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  className,
  badge,
  title,
  subtitle,
  action,
  align = "left",
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          "flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10 md:mb-12",
          align === "center" && "md:flex-col md:items-center text-center",
          className
        )
      )}
      {...props}
    >
      <div>
        {badge && (
          <span className="inline-block text-xs font-mono font-semibold uppercase tracking-widest text-accent mb-2">
            {"//"} {badge}
          </span>
        )}
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-text">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base text-text-muted max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
