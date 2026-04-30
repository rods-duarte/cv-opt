import { useState } from "react";
import { FormError } from "@/hooks/useForm";

interface TagsFieldProps {
  id: string;
  label: string;
  value: string[];
  error?: FormError | null;
  onChange: (name: string, value: string[]) => void;
}

export default function TagsField({
  id,
  label,
  value,
  error,
  onChange,
}: Readonly<TagsFieldProps>) {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();
      const normalized = normalizeTag(inputValue);
      
      if (value.includes(normalized)) {
        setInputValue("");
        return;
      }

      onChange(id, [...value, normalizeTag(inputValue)]);
      setInputValue("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(
      id,
      value.filter((tag) => tag !== tagToRemove)
    );
  };

  const normalizeTag = (value: string) => {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}


  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm text-neutral-200">{label}</label>

      <input
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="h-12 px-4 rounded-full bg-neutral-800 text-white border border-neutral-700 focus:ring-2 focus:ring-sky-500"
        placeholder="Digite e pressione Enter"
      />

      <div className="flex flex-wrap gap-2">
        {value.map((item) => (
          <span
            key={item}
            className="flex items-center gap-2 rounded-full bg-sky-600 px-3 py-1 text-sm text-white"
          >
            {item}
            <button
              type="button"
              onClick={() => handleRemoveTag(item)}
              className="text-xs hover:opacity-80 cursor-pointer"
            >
              ✕
            </button>
          </span>
        ))}
      </div>

      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
}
