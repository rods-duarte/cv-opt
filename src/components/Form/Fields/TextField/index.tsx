import React from "react";
import { FormError } from "@/hooks/useForm";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  autoComplete?: string;
  error?: FormError | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function TextField({
  id,
  label,
  value,
  required,
  autoComplete,
  error,
  onChange,
}: Readonly<TextFieldProps>) {
  const inputBaseStyles = `
    w-full h-12 px-4 rounded-full bg-neutral-800 text-white
    border transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-sky-500
  `;

  const hasError = error?.fieldId === id;

  return (
    <>
      <label
        htmlFor={id}
        className="absolute -top-2 left-4 px-1 text-xs text-neutral-200"
      >
        {label}
      </label>

      <input
        id={id}
        name={id}
        type="text"
        required={required}
        autoComplete={autoComplete}
        placeholder={label}
        value={value}
        onChange={onChange}
        className={`
          ${inputBaseStyles}
          ${hasError
            ? "border-red-500"
            : "border-neutral-700 hover:border-neutral-500"
          }
        `}
      />
    </>
  );
}
