import { FormError } from "@/hooks/useForm";

interface LongTextFieldProps {
  id: string;
  label: string;
  value: string;
  required?: boolean;
  autoComplete?: string;
  error?: FormError | null;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export default function LongTextField(props: LongTextFieldProps) {
    const { id, label, value, required, autoComplete, error, onChange } = props;

    const inputBaseStyles = `
    w-full h-40 px-4 rounded-4xl bg-neutral-800 text-white
    border transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none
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

        <textarea 
        id={id}
        name={id}
        required={required}
        autoComplete={autoComplete}
        placeholder={label}
        value={value}
        onChange={onChange}
        className={`
          ${inputBaseStyles}
          h-32 pt-4
          ${hasError
            ? "border-red-500"
            : "border-neutral-700 hover:border-neutral-500"
          }
        `}
      />
    </>
  );
}