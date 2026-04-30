import { FormError, FormField, FormState } from "@/hooks/useForm";
import FieldRenderer from "./FieldRenderer";

export interface FormConfig {
  formError: FormError | null;
  formValues: any;
  canSubmit: boolean;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  setValue: (name: string, value: any) => void;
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
  const { formValues, formError, canSubmit, handleChange, handleSubmit, setValue } = formConfig;

  const colSpanMap: Record<number, string> = {
    1: "col-span-1",
    2: "col-span-2",
    3: "col-span-3",
    4: "col-span-4",
    5: "col-span-5",
    6: "col-span-6",
    7: "col-span-7",
    8: "col-span-8",
    9: "col-span-9",
    10: "col-span-10",
    11: "col-span-11",
    12: "col-span-12",
  };

  return (
    <form
      className="grid w-full grid-cols-12 gap-4"
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Mapeamento dos campos para um conjunto de <label> e <input> */}
      {fields.map((field) => (
        <div key={String(field.id)} className={`relative ${colSpanMap[field.width || 12]}`}>
          <FieldRenderer
            field={field as FormField<any>}
            value={formValues[field.id]}
            error={formError}
            onChange={(value) => {
              console.log("Form Change:", field.id, value); 
              setValue(field.id, value)}}
          />
        </div>
      ))}

      {/* Container para o botão de submit e a mensagem de erro */}
      <div className="col-span-12 flex flex-col items-center mt-4">
        <button
          type="submit"
          disabled={disabled || !canSubmit}
          className="
            rounded-full bg-sky-500 px-6 py-3 text-md font-semibold text-white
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