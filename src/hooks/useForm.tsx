import {
  useState,
  useEffect,
  HTMLInputTypeAttribute,
  useCallback,
  useMemo,
} from "react";

export interface FormField {
  id: string;
  label: string;
  type: HTMLInputTypeAttribute | undefined;
  variant: "outlined" | "filled" | "standard";
  fullWidth: boolean;
  required: boolean;
  autoComplete?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  validations?: FieldValidation[];
}

interface FieldValidation {
  errorMessage: string;
  validationCallback: (value: string, formValues: FormState) => boolean;
}

export interface FormError {
  fieldId: string;
  message: string;
}

interface FormState {
  [key: string]: string;
}

interface Props {
  fields: FormField[];
  submitCallback: (formValues: FormState) => void | Promise<void>;
}

export default function useForm({ fields, submitCallback }: Props) {
  const [formValues, setFormValues] = useState<FormState>({});
  const [formError, setFormError] = useState<FormError | null>(null);

  const canSubmit = useMemo(() => {
    const requiredFields = fields
      .filter((field) => field.required)
      .map((field) => field.id);
    return requiredFields.every(
      (fieldId) => formValues[fieldId] && formValues[fieldId].trim() !== ""
    );
  }, [fields, formValues]);

  const handleValidation = useCallback(() => {
    for (const field of fields) {
      if (!field.validations) continue;

      for (const validation of field.validations) {
        if (validation.validationCallback(formValues[field.id] || "", formValues)) {
          return {
            fieldId: field.id,
            message: validation.errorMessage,
          };
        }
      }
    }

    return null;
  }, [fields, formValues]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      const validationError = handleValidation();
      setFormError(validationError);

      if (validationError) return;

      if (submitCallback && canSubmit) {
        await submitCallback(formValues);
      }
    },
    [submitCallback, canSubmit]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setFormValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  useEffect(() => {
    // Initialize form fields state based on the provided fields
    const tempFormFields = { ...formValues };
    fields.forEach((field) => {
      tempFormFields[field.id] = field?.value || "";
    });
    setFormValues(tempFormFields);
  }, []);

  return {
    formValues,
    formError,
    setFormValues,
    handleSubmit,
    handleChange,
    canSubmit,
  };
}
