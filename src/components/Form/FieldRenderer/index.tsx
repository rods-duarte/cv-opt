import { FormField } from "@/hooks/useForm";
import TextField from "../Fields/TextField";
import LongTextField from "../Fields/LongTextField";
import TagsField from "../Fields/TagsField";
import RepeatField from "../Fields/RepeatField";
import { memo } from "react";

interface Props<T> {
  formId: string;
  field: FormField<T>;
  value: any;
  error?: string;
  formErrors?: Record<string, string>;
  onChange: (name: string, value: any) => void;
}

function FieldRenderer<T>(props: Props<T>) {
  const { formId, field, onChange, error, formErrors, value } = props;
  
  switch (field.type) {
    case "email":
    case "password":
    case "text":
      return (
        <TextField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          onChange={(e) => onChange(field.id, e.target.value)}
          value={value ?? ""}
          required={field.required}
          autoComplete={field.autoComplete || ""}
          error={error}
          type={field.type}
          placeholder={field.placeholder}
        />
      );
    case "longtext":
      return (
        <LongTextField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          onChange={(e) => onChange(field.id, e.target.value)}
          value={value ?? ""}
          required={field.required}
          error={error}
          placeholder={field.placeholder}
        />
      );
    case "tags":
      return (
        <TagsField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          value={value ?? []}
          onChange={onChange}
          error={error}
          placeholder={field.placeholder}
        />
      );
    case "repeat":
      return (
        <RepeatField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          fields={field.fields}
          value={value ?? []}
          onChange={onChange}
          error={error}
          formErrors={formErrors}
          min={field.minItems}
          max={field.maxItems}
          itemLabel={field.itemLabel}
        />
      );
    default:
      return null;
  }
}

const MemoizedFieldRenderer = memo(FieldRenderer) as typeof FieldRenderer;
export default MemoizedFieldRenderer;