import { FormField } from "@/hooks/useForm";
import TextField from "../Fields/TextField";
import LongTextField from "../Fields/LongTextField";
import TagsField from "../Fields/TagsField";
import LocationPickerField from "../Fields/LocationPickerField";
import RepeatField from "../Fields/RepeatField";
import { memo } from "react";

interface Props<T> {
  formId: string;
  field: FormField<T>;
  value: unknown;
  error?: string;
  formErrors?: Record<string, string>;
  canEdit: boolean;
  onChange: (name: string, value: unknown) => void;
}

function FieldRenderer<T>(props: Props<T>) {
  const { formId, field, onChange, error, formErrors, value, canEdit } = props;
  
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
          value={typeof value === "string" ? value : value != null ? String(value) : ""}
          required={field.required}
          autoComplete={field.autoComplete || ""}
          error={error}
          type={field.type}
          placeholder={field.placeholder}
          canEdit={canEdit}
          mask={field.type === "text" ? field.mask : undefined}
        />
      );
    case "longtext":
      return (
        <LongTextField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          onChange={(e) => onChange(field.id, e.target.value)}
          value={typeof value === "string" ? value : value != null ? String(value) : ""}
          required={field.required}
          error={error}
          placeholder={field.placeholder}
          canEdit={canEdit}
        />
      );
    case "tags":
      return (
        <TagsField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          value={Array.isArray(value) ? (value as string[]) : []}
          onChange={onChange}
          error={error}
          placeholder={field.placeholder}
          canEdit={canEdit}
        />
      );
    case "location":
      return (
        <LocationPickerField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          value={typeof value === "string" ? value : value != null ? String(value) : ""}
          required={field.required}
          onChange={onChange}
          error={error}
          placeholder={field.placeholder}
          canEdit={canEdit}
        />
      );
    case "repeat":
      return (
        <RepeatField
          formId={formId}
          id={String(field.id)}
          label={field.label}
          fields={field.fields}
          value={Array.isArray(value) ? (value as Record<string, unknown>[]) : []}
          onChange={onChange}
          error={error}
          formErrors={formErrors}
          min={field.minItems}
          max={field.maxItems}
          itemLabel={field.itemLabel}
          canEdit={canEdit}
        />
      );
    default:
      return null;
  }
}

const MemoizedFieldRenderer = memo(FieldRenderer) as typeof FieldRenderer;
export default MemoizedFieldRenderer;