"use client";

import {
  useState,
  useCallback,
  useMemo,
  useId,
} from "react";


interface BaseFormField<T> {
  id: keyof T & string;
  label: string;
  required: boolean;
  width?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  initialValue?: any;
  placeholder?: string;
  validations?: FieldValidation<T>[];
}

export interface TextField<T> extends BaseFormField<T> {
  type: 'text';
  autoComplete?: string;
}

export interface EmailField<T> extends BaseFormField<T> {
  type: 'email';
  autoComplete?: string;
}

export interface PasswordField<T> extends BaseFormField<T> {
  type: 'password';
  autoComplete?: string;
}

export interface LongTextField<T> extends BaseFormField<T> {
  type: 'longtext';
  autoComplete?: string;
}

export interface TagsField<T> extends BaseFormField<T> {
  type: 'tags';
  autoComplete?: string;
}

export interface RepeatField<TParent, TItem> extends BaseFormField<TParent> {
  type: 'repeat';
  itemLabel?: string;
  fields: FormField<TItem>[];
  minItems?: number;
  maxItems?: number;
}

export type FormField<T> = TextField<T> | EmailField<T> | PasswordField<T> | LongTextField<T> | TagsField<T> | RepeatField<T, any>;

interface FieldValidation<T> {
  errorMessage: string;
  validationCallback: (value: string, formValues: T) => boolean;
}

export interface FormError {
  fieldId: string;
  message: string;
}

export interface FormState {
  [key: string]: any;
}

interface Props<T> {
  fields: FormField<T>[];
  submitCallback: (formValues: T) => void | Promise<void>;
}

export default function useForm<T extends FormState>({ fields, submitCallback }: Props<T>) {
  const [formValues, setFormValues] = useState<T>(() => {
    return fields.reduce((acc, field) => {
      if (field.initialValue !== undefined) {
        acc[field.id] = field.initialValue;
      } else {
        if (field.type === "repeat" || field.type === "tags") {
          acc[field.id] = [];
        } else {
          acc[field.id] = "";
        }
      }
      return acc;
    }, {} as any);
  });
  const [formError, setFormError] = useState<FormError | null>(null);
  const formId = useId();

  const setValue = useCallback((name: string, value: any) => {
    console.log("SET VALUE:", name, value);
    console.trace('CALL STACK TRACE');
    setFormValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const canSubmit = useMemo(() => {
    const requiredFields = fields
      .filter((field) => field.required)
      .map((field) => field.id);

    const allRequiredFilled = requiredFields.every(
      (fieldId) => formValues[fieldId] && String(formValues[fieldId]).trim() !== ""
    );

    let hasValidationErrors = false;
    for (const field of fields) {
      if (field.validations) {
        for (const validation of field.validations) {
          if (!validation.validationCallback(formValues[field.id] || "", formValues)) {
            hasValidationErrors = true;
            break;
          }
        }
      }
    }
    return allRequiredFilled && !hasValidationErrors;
  }, [fields, formValues]);

  const handleValidation = useCallback(() => {
    for (const field of fields) {
      const value = formValues[field.id];

      const isEmpty = Array.isArray(value) ? value.length === 0 : (value === undefined || value === null || String(value).trim() === "");

      if (field.required && isEmpty) {
        return {
          fieldId: String(field.id),
          message: "Este campo é obrigatório",
        };
      }

      if (field.validations) {
        for (const validation of field.validations) {
          if (!validation.validationCallback(value, formValues)) {
            return {
              fieldId: String(field.id),
              message: validation.errorMessage,
            };
          }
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
        try {
          await submitCallback(formValues);
        } catch (error) {
          const formError = {
            fieldId: "form",
            message:
              error instanceof Error ? error.message : "Ocorreu um erro",
          };
          setFormError(formError);
        }
      }
    },
    [submitCallback, canSubmit, formValues, handleValidation] 
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.preventDefault();
    setValue(e.target.name, e.target.value);
  }, []);

  return {
    formId,
    formValues,
    formError,
    setFormValues,
    setValue,
    handleSubmit,
    handleChange,
    canSubmit,
  };
}