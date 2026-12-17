import { AnyFormField, FormField, FormState, FormErrors, FormStatus, FormSection } from "@/hooks/useForm";
import FieldRenderer from "./FieldRenderer";

export interface FormConfig<T extends FormState = FormState> {
  formId: string;
  formErrors: FormErrors;
  formStatus: FormStatus;
  formValues: T;
  sections?: FormSection[];
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  setFormStatus: (status: FormStatus) => void;
  setValue: (name: string, value: unknown) => void;
}

interface Props<T extends FormState> {
  fields: FormField<T>[];
  formConfig: FormConfig<T>;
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
  const { formId, formValues, formErrors, handleSubmit, setValue, sections, formStatus, setFormStatus } = formConfig;
  const valuesMap = formValues as Record<string, unknown>;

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

  const unsectionedFields = fields.filter((field) => !field.sectionId);

  return (
    <form
      className={`
          grid w-full grid-cols-12 gap-y-5 gap-x-4 p-8 rounded-3xl 
          bg-neutral-900/40 backdrop-blur-xl 
          border border-neutral-700/50 shadow-2xl
          ${className}
        `}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="col-span-12 flex items-center justify-end gap-4">
        <button
          className="text-xs font-semibold text-neutral-500 uppercase tracking-widest hover:text-white transition-colors cursor-pointer"
          hidden={formStatus === FormStatus.EDIT}
          type="button"
          onClick={() => setFormStatus(FormStatus.EDIT)}
        >
          Editar
        </button>
      </div>
      {unsectionedFields.map((field) => (
        <div
          key={String(field.id)}
          className={`relative ${colSpanMap[field.width || 12]}`}
        >
          <FieldRenderer
            formId={formId}
            field={field as AnyFormField}
            value={valuesMap[field.id]}
            error={formErrors[String(field.id)]}
            formErrors={formErrors}
            canEdit={formStatus === FormStatus.EDIT}
            onChange={setValue}
          />
        </div>
      ))}

      {sections?.map((section) => {
        const sectionFields = fields.filter(
          (field) => field.sectionId === section.id,
        );
        if (sectionFields.length === 0) return null;

        return (
          <div
            key={section.id}
            className="col-span-12 grid grid-cols-12 gap-y-5 gap-x-4 mt-4 border-t border-neutral-800/80 pt-6"
          >
            <div className="col-span-12 mb-1">
              <h3 className="text-lg font-semibold tracking-tight text-neutral-200">
                {section.title}
              </h3>
              {section.description && (
                <p className="text-sm text-neutral-500 mt-1">
                  {section.description}
                </p>
              )}
            </div>

            {sectionFields.map((field) => (
              <div
                key={String(field.id)}
                className={`relative ${colSpanMap[field.width || 12]}`}
              >
                <FieldRenderer
                  formId={formId}
                  field={field as AnyFormField}
                  value={valuesMap[field.id]}
                  error={formErrors[String(field.id)]}
                  formErrors={formErrors}
                  canEdit={formStatus === FormStatus.EDIT}
                  onChange={setValue}
                />
              </div>
            ))}
          </div>
        );
      })}

      {extraContent && (
        <div className="col-span-12 w-full mt-2">{extraContent}</div>
      )}

      {formErrors["form"] && (
        <div className="col-span-12 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-center text-xs font-semibold text-red-400">
          {formErrors["form"]}
        </div>
      )}

      <div className="col-span-12 flex flex-col items-center mt-6 w-full">
        <button
          type="submit"
          disabled={disabled}
          hidden={formStatus !== FormStatus.EDIT}
          className="
              w-full min-w-[160px] rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98]
              px-6 py-3 text-sm font-semibold text-white shadow-md shadow-sky-500/20
              transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-40
              cursor-pointer text-center
            "
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
