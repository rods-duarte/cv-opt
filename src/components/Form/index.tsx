import { FormError, FormField, FormState } from "@/hooks/useForm";

interface FormConfig {
  formError: FormError | null;
  formValues: any;
  canSubmit: boolean;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
}

interface Props<T> {
  fields: FormField<T>[];
  formConfig: FormConfig;
  submitLabel: string;
  disabled?: boolean;
  extraContent?: React.ReactNode;
}

export default function Form<T extends FormState>({
  fields,
  submitLabel,
  formConfig,
  disabled,
  extraContent,
}: Readonly<Props<T>>) {
  const { formValues, formError, canSubmit, handleChange, handleSubmit } = formConfig;
  // Estilos base para os inputs para evitar repetição
  const inputBaseStyles = `
    w-full h-14 px-4 rounded-full bg-neutral-800 text-white
    border transition-colors duration-200
    focus:outline-none focus:ring-2 focus:ring-sky-500
  `;

  return (
    // O <Box component="form"> vira uma tag <form>
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Mapeamento dos campos para um conjunto de <label> e <input> */}
      {fields.map((field) => (
        <div key={String(field.id)} className="relative">
          <label
            htmlFor={String(field.id)}
            className="absolute -top-2 left-4 px-1 text-xs text-neutral-200"
          >
            {field.label}
          </label>
          <input
            id={String(field.id)}
            name={String(field.id)}
            type={field.type}
            required={field.required}
            autoComplete={field.autoComplete}
            placeholder={field.label}
            value={formValues[field.id] || ""}
            onChange={handleChange}
            className={`
              ${inputBaseStyles}
              ${ formError?.fieldId === field.id
                  ? "border-red-500"
                  : "border-neutral-700 hover:border-neutral-500"
              }
            `}
          />
        </div>
      ))}

      {/* Container para o botão de submit e a mensagem de erro */}
      <div>
        <button
          type="submit"
          disabled={disabled || !canSubmit}
          className="
            w-full rounded-full bg-sky-500 py-3 text-md font-semibold text-white
            transition-opacity duration-200 hover:opacity-90
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          {submitLabel}
        </button>

        {/* Mensagem de erro do formulário */}
        <p className="mt-2 min-h-[1.5em] text-center text-sm text-red-500">
          {formError?.message}
        </p>
      </div>

      {extraContent}
    </form>
  );
}