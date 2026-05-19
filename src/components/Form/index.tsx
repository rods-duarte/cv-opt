import { FormError, FormField, FormState } from "@/hooks/useForm";
import FieldRenderer from "./FieldRenderer";

export interface FormConfig {
  formId: string;
  formError: FormError | null;
  formValues: any;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  setValue: (name: string, value: any) => void;
}

interface Props<T> {
  fields: FormField<T>[];
  formConfig: FormConfig;
  submitLabel: string;
  disabled?: boolean;
  extraContent?: React.ReactNode;
  className?: string;
}

export default function Form<T extends FormState>({
  fields,
  submitLabel,
  formConfig,
  disabled,
  extraContent,
  className,
}: Readonly<Props<T>>) {
  const { formId, formValues, formError, handleSubmit, setValue } = formConfig;

  const colSpanMap: Record<number, string> = {
    1: "col-span-1", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4",
    5: "col-span-5", 6: "col-span-6", 7: "col-span-7", 8: "col-span-8",
    9: "col-span-9", 10: "col-span-10", 11: "col-span-11", 12: "col-span-12",
  };

  return (
    <form
      // Aqui está a mágica do Glassmorphism:
      className={`
        grid w-full grid-cols-12 gap-y-5 gap-x-4 p-8 rounded-3xl 
        bg-neutral-900/40 backdrop-blur-xl 
        border border-neutral-700/50 shadow-2xl
        ${className}
      `}
      onSubmit={handleSubmit}
      noValidate
    >
      {fields.map((field) => (
        <div key={String(field.id)} className={`relative ${colSpanMap[field.width || 12]}`}>
          <FieldRenderer
            formId={formId}
            field={field as FormField<any>}
            value={formValues[field.id]}
            error={formError}
            onChange={setValue}
          />
        </div>
      ))}

      {extraContent && <div className="col-span-12 w-full mt-2">{extraContent}</div>}

      {/* Caixa de Erro Geral do Form */}
      {formError && formError.fieldId === "form" && (
        <div className="col-span-12 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-center text-xs font-semibold text-red-400">
          {formError.message}
        </div>
      )}

      {/* Botão de Enviar */}
      <div className="col-span-12 flex flex-col items-center mt-6 w-full">
        <button
          type="submit"
          disabled={disabled}
          className="
            w-full min-w-[160px] rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98]
            px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-500/20
            transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40
            cursor-pointer text-center
          "
        >
          {disabled ? "Processando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}