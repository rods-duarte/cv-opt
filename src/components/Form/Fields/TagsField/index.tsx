import React, { useState } from "react";
import { FormError } from "@/hooks/useForm";
import { XMarkIcon } from "@heroicons/react/24/solid";

interface TagsFieldProps {
  formId: string;
  id: string;
  label: string;
  value: string[];
  error?: FormError | null;
  placeholder?: string;
  onChange: (name: string, value: string[]) => void;
}

export default function TagsField({
  formId,
  id,
  label,
  placeholder,
  value = [],
  error,
  onChange,
}: Readonly<TagsFieldProps>) {
  const [inputValue, setInputValue] = useState("");
  const htmlId = `${formId}-${id}`;
  const hasError = error?.fieldId === id;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();
      const normalized = inputValue.trim().toLowerCase().replace(/\s+/g, " ");
      
      if (value.includes(normalized)) {
        setInputValue("");
        return;
      }

      onChange(id, [...value, normalized]);
      setInputValue("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(id, value.filter((tag) => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-col w-full group">
      <label
        htmlFor={htmlId}
        className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-sky-400"
      >
        {label}
      </label>

      <input
        id={htmlId}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder || "Digite e pressione Enter..."}
        className={`
          w-full h-11 px-4 rounded-xl bg-neutral-900 text-neutral-100 placeholder-neutral-600
          border text-sm font-medium transition-all duration-200 outline-none focus:ring-4
          ${hasError
            ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/10"
            : "border-neutral-800 hover:border-neutral-700 focus:border-sky-500 focus:ring-sky-500/10"
          }
        `}
      />

      {/* Grid Dinâmico de Tags */}
      {(Array.isArray(value) ? value : []).length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2.5 p-2 rounded-xl bg-neutral-950/40 border border-neutral-800/60">
          {(Array.isArray(value) ? value : []).map((item) => (
            <span
              key={item}
              className="flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 text-xs font-semibold uppercase tracking-wider"
            >
              {item}
              <button
                type="button"
                onClick={() => handleRemoveTag(item)}
                className="rounded-md p-0.5 hover:bg-sky-500/20 text-sky-400/70 hover:text-sky-400 transition-colors cursor-pointer"
              >
                <XMarkIcon className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {hasError && (
        <span className="text-xs font-medium text-red-400 mt-1.5 ml-1">
          {error.message}
        </span>
      )}
    </div>
  );
}