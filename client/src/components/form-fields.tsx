import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "../lib/utils";

type FieldProps = {
  label: string;
  hint?: string;
  className?: string;
  error?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  endAction?: ReactNode;
};

export function InputField(
  props: FieldProps &
    InputHTMLAttributes<HTMLInputElement>
) {
  const { label, hint, className, error, startIcon, endIcon, endAction, ...inputProps } = props;

  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-paper">{label}</span>
      {hint ? <span className="-mt-1 text-xs text-paper/58">{hint}</span> : null}
      <div className="relative">
        {startIcon ? <span className="field-icon left-3">{startIcon}</span> : null}
        <input
          aria-invalid={Boolean(error)}
          className={cn(
            "field-shell w-full",
            startIcon ? "pl-11" : "",
            endIcon || endAction ? "pr-11" : "",
            error ? "field-shell-error" : ""
          )}
          {...inputProps}
        />
        {endIcon ? <span className="field-icon right-3">{endIcon}</span> : null}
        {endAction ? <span className="field-action right-2">{endAction}</span> : null}
      </div>
      {error ? <span className="text-xs font-medium text-danger">{error}</span> : null}
    </label>
  );
}

export function TextareaField(
  props: FieldProps &
    TextareaHTMLAttributes<HTMLTextAreaElement>
) {
  const { label, hint, className, error, ...inputProps } = props;

  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-paper">{label}</span>
      {hint ? <span className="-mt-1 text-xs text-paper/58">{hint}</span> : null}
      <textarea
        aria-invalid={Boolean(error)}
        className={cn("field-shell min-h-[140px] resize-y", error ? "field-shell-error" : "")}
        {...inputProps}
      />
      {error ? <span className="text-xs font-medium text-danger">{error}</span> : null}
    </label>
  );
}

export function SelectField(
  props: FieldProps &
    SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }
) {
  const { label, hint, className, options, error, ...inputProps } = props;

  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-medium text-paper">{label}</span>
      {hint ? <span className="-mt-1 text-xs text-paper/58">{hint}</span> : null}
      <select aria-invalid={Boolean(error)} className={cn("field-shell", error ? "field-shell-error" : "")} {...inputProps}>
        {options.map((option) => (
          <option className="bg-ink text-paper" key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <span className="text-xs font-medium text-danger">{error}</span> : null}
    </label>
  );
}
