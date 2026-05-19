import React from "react";
import { FormError } from "@/hooks/useForm";

interface LongTextFieldProps {
  formId: string;
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  required?: boolean;
  error?: FormError | null;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export default function LongTextField({
  formId,
  id,
  label,
  value,
  placeholder,
  required,
  error,
  onChange,
}: Readonly<LongTextFieldProps>) {
  const htmlId = `${formId}-${id}`;
  const hasError = error?.fieldId === id;

  return (
    <div className="flex flex-col w-full group">
      <label
        htmlFor={htmlId}
        className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-sky-400"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <textarea
        id={htmlId}
        name={id}
        placeholder={placeholder || `Escreva aqui...`}
        value={value}
        onChange={onChange}
        aria-invalid={hasError}
        className={`
          w-full h-32 p-4 rounded-xl bg-neutral-900 text-neutral-100 placeholder-neutral-600
          border text-sm font-medium transition-all duration-200 outline-none resize-none
          focus:ring-4
          ${hasError
            ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/10 text-red-200"
            : "border-neutral-800 hover:border-neutral-700 focus:border-sky-500 focus:ring-sky-500/10"
          }
        `}
      />

      {hasError && (
        <span className="text-xs font-medium text-red-400 mt-1.5 ml-1">
          {error.message}
        </span>
      )}
    </div>
  );
}