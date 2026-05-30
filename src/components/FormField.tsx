import type { ReactNode } from "react";

interface FormFieldProps {
  label: string;
  children: ReactNode;
  hint?: string;
}

export function FormField({ label, children, hint }: FormFieldProps) {
  return (
    <div className="block space-y-2">
      <span className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
        {label}
        {hint ? <span className="normal-case tracking-normal text-slate-500">{hint}</span> : null}
      </span>
      {children}
    </div>
  );
}
