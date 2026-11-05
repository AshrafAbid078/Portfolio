import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const Label: React.FC<LabelProps> = ({
  className,
  required,
  children,
  ...props
}) => (
  <label
    className={twMerge(
      clsx(
        "block text-xs font-semibold uppercase tracking-wider text-text-muted mb-1.5",
        className
      )
    )}
    {...props}
  >
    {children}
    {required && <span className="text-danger ml-1">*</span>}
  </label>
);

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={error ? "true" : undefined}
      className={twMerge(
        clsx(
          "w-full h-10 px-3.5 text-sm bg-surface text-text rounded-chip border transition-colors",
          "placeholder:text-text-muted/60",
          "focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent",
          "disabled:opacity-50 disabled:bg-bg-subtle disabled:cursor-not-allowed",
          error ? "border-danger focus:border-danger focus:ring-danger" : "border-border",
          className
        )
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, rows = 4, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={error ? "true" : undefined}
      className={twMerge(
        clsx(
          "w-full px-3.5 py-2.5 text-sm bg-surface text-text rounded-chip border transition-colors resize-y",
          "placeholder:text-text-muted/60",
          "focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent",
          "disabled:opacity-50 disabled:bg-bg-subtle disabled:cursor-not-allowed",
          error ? "border-danger focus:border-danger focus:ring-danger" : "border-border",
          className
        )
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export interface FieldErrorProps extends React.HTMLAttributes<HTMLParagraphElement> {
  message?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({
  className,
  message,
  children,
  ...props
}) => {
  const content = message || children;
  if (!content) return null;
  return (
    <p
      role="alert"
      className={twMerge(clsx("text-xs text-danger mt-1.5 flex items-center gap-1", className))}
      {...props}
    >
      {content}
    </p>
  );
};

