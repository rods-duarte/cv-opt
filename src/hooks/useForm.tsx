"use client";

import { useState, useCallback, useMemo, useId } from "react";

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

export interface FormState {
  [key: string]: any;
}

export type FormErrors = Record<string, string>;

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
  
  // Alterado de um único erro para um objeto de erros
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const formId = useId();

  const setValue = useCallback((name: string, value: any) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
    // Opcional: Limpar o erro daquele campo assim que o usuário digita algo
    setFormErrors((prev) => {
      if (!prev[name]) return prev;
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
  }, []);

  const canSubmit = useMemo(() => {
    for (const field of fields) {
      const value = formValues[field.id];
      const isEmpty = Array.isArray(value) ? value.length === 0 : (value === undefined || value === null || String(value).trim() === "");
      if (field.required && isEmpty) return false;

      if (field.validations) {
        for (const validation of field.validations) {
          if (!validation.validationCallback(value || "", formValues)) return false;
        }
      }

      if (field.type === "repeat") {
        const items = Array.isArray(value) ? value : [];
      
        // @ts-ignore
        for (const item of items) {
          for (const subField of field.fields) {
            const subValue = item[subField.id];
            const isSubEmpty = Array.isArray(subValue) ? subValue.length === 0 : (subValue === undefined || subValue === null || String(subValue).trim() === "");
            if (subField.required && isSubEmpty) return false;
            if (subField.validations) {
              for (const validation of subField.validations) {
                if (!validation.validationCallback(subValue || "", formValues)) return false;
              }
            }
          }
        }
      }
    }
    return true;
  }, [fields, formValues]);

  // Agora varre TODO o formulário e guarda TODOS os erros
  const handleValidation = useCallback(() => {
    const newErrors: FormErrors = {};

    for (const field of fields) {
      const value = formValues[field.id];
      const isEmpty = Array.isArray(value) ? value.length === 0 : (value === undefined || value === null || String(value).trim() === "");

      if (field.required && isEmpty) {
        newErrors[String(field.id)] = "Este campo é obrigatório";
      } else if (field.validations) {
        for (const validation of field.validations) {
          if (!validation.validationCallback(value || "", formValues)) {
            newErrors[String(field.id)] = validation.errorMessage;
            break; 
          }
        }
      }

      if (field.type === "repeat") {
        const items = Array.isArray(value) ? value : [];
        // @ts-ignore
        for (let i = 0; i < items.length; i++) {
          //@ts-ignore
          const item = items[i];
          for (const subField of field.fields) {
            const subValue = item[subField.id];
            const isSubEmpty = Array.isArray(subValue) ? subValue.length === 0 : (subValue === undefined || subValue === null || String(subValue).trim() === "");
            const expectedErrorId = `${String(field.id)}[${i}].${String(subField.id)}`;

            if (subField.required && isSubEmpty) {
              newErrors[expectedErrorId] = "Este campo é obrigatório";
            } else if (subField.validations) {
              for (const validation of subField.validations) {
                if (!validation.validationCallback(subValue || "", formValues)) {
                  newErrors[expectedErrorId] = validation.errorMessage;
                  break;
                }
              }
            }
          }
        }
      }
    }
    return newErrors;
  }, [fields, formValues]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const validationErrors = handleValidation();
      setFormErrors(validationErrors);
      
      if (Object.keys(validationErrors).length > 0) return;
      
      if (submitCallback && canSubmit) {
        try {
          await submitCallback(formValues);
        } catch (error) {
          setFormErrors({ form: error instanceof Error ? error.message : "Ocorreu um erro" });
        }
      }
    },
    [submitCallback, canSubmit, formValues, handleValidation] 
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.preventDefault();
    setValue(e.target.name, e.target.value);
  }, [setValue]);

  return {
    formId,
    formValues,
    formErrors,
    setFormValues,
    setValue,
    handleSubmit,
    handleChange,
    canSubmit,
  };
}