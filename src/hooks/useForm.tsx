"use client";

import {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";


interface BaseFormField<T> {
  id: keyof T & string;
  label: string;
  required: boolean;
  width?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  initialValue?: any;
  validations?: FieldValidation<T>[];
}

export interface TextField<T> extends BaseFormField<T> {
  type: 'text';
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
  fields: FormField<TItem>[];
  minItems?: number;
  maxItems?: number;
}

export type FormField<T> = TextField<T> | LongTextField<T> | TagsField<T> | RepeatField<T, any>;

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
  const [formValues, setFormValues] = useState<T>({} as T);
  const [formError, setFormError] = useState<FormError | null>(null);

  useEffect(() => {
    const initialValues = fields.reduce((acc, field) => {
      acc[field.id] = field.initialValue || undefined;
      return acc;
    }, {} as Record<keyof T, any>);
    setFormValues(initialValues as T);
  }, []);

  const setValue = useCallback((name: string, value: any) => {
    console.log("SET VALUE:", name, value);
    console.trace('CALL STACK TRACE');
    setFormValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const canSubmit = useMemo(() => {
    const requiredFields = fields
      .filter((field) => field.required)
      .map((field) => field.id);
    return requiredFields.every(
      (fieldId) => formValues[fieldId] && String(formValues[fieldId]).trim() !== ""
    );
  }, [fields, formValues]);

  const handleValidation = useCallback(() => {
    for (const field of fields) {
      if (!field.validations) continue;
      for (const validation of field.validations) {
        if (
          !validation.validationCallback(formValues[field.id] || "", formValues)
        ) {
          return {
            fieldId: String(field.id),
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
    formValues,
    formError,
    setFormValues,
    setValue,
    handleSubmit,
    handleChange,
    canSubmit,
  };
}