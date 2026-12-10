import { applyMask, FieldMask, getMaskInputMode } from "@/utils/masks";
import React from "react";

interface TextFieldProps {
  formId: string;
  id: string;
  label: string;
  value: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  type?: "text" | "email" | "password";
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  canEdit: boolean;
  mask?: FieldMask;
}

export default function TextField({
  formId,
  id,
  label,
  value,
  required,
  autoComplete,
  placeholder,
  error,
  type = "text",
  onChange,
  canEdit,
  mask
}: Readonly<TextFieldProps>) {
  const htmlId = `${formId}-${id}`;
  const hasError = !!error;
  const displayValue = mask ? applyMask(value, mask) : value;
  const inputMode = getMaskInputMode(mask);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (mask) {
      e.target.value = applyMask(e.target.value, mask);
    }
    onChange(e);
  };

  return (
    <div className="flex flex-col w-full group">
      <label htmlFor={htmlId} className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-sky-400">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        id={htmlId}
        name={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        placeholder={placeholder || label.toLowerCase()}
        value={displayValue}
        onChange={handleChange}
        aria-invalid={hasError}
        disabled={!canEdit}
        className={`w-full h-11 px-4 rounded-xl bg-neutral-900 text-neutral-100 placeholder-neutral-600 border text-sm font-medium transition-all duration-200 outline-none focus:ring-4 
          ${hasError ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/10 text-red-200" : "border-neutral-800 hover:border-neutral-700 focus:border-sky-500 focus:ring-sky-500/10"}
          ${!canEdit && "cursor-not-allowed opacity-80"}
          `}
      />
      {hasError && <span className="text-xs font-medium text-red-400 mt-1.5 ml-1 animate-fadeIn">{error}</span>}
    </div>
  );
}