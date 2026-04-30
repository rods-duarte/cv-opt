import { FormError, FormField } from "@/hooks/useForm";
import TextField from "../Fields/TextField";
import LongTextField from "../Fields/LongTextField";
import TagsField from "../Fields/TagsField";
import RepeatField from "../Fields/RepeatField";

interface Props<T> {
  field: FormField<T>;
  value: any;
  error?: FormError | null;
  onChange: (value: any) => void;
}

export default function FieldRenderer<T>(props: Props<T>) {
  const { field, onChange, error, value } = props;
  switch (field.type) {
    case "text":
      return (
        <TextField
          id={String(field.id)}
          label={field.label}
          onChange={(e) => onChange(e.target.value)}
          value={value ?? ""}
          required={field.required}
          autoComplete={field.autoComplete || ""}
          error={error}
        />
      );
    case "longtext":
      return (
        <LongTextField
          id={String(field.id)}
          label={field.label}
          onChange={(e) => onChange(e.target.value)}
          value={value ?? ""}
          required={field.required}
          error={error}
        />
      );
    case "tags":
      return (
        <TagsField
          id={String(field.id)}
          label={field.label}
          value={value ?? []}
          onChange={onChange}
          error={error}
        />
      );
    case "repeat":
      return (
        <RepeatField
          id={String(field.id)}
          label={field.label}
          fields={field.fields}
          value={value ?? []}
          onChange={onChange}
          error={error}
          min={field.minItems}
          max={field.maxItems}
        />
      );
    default:
      return null;
  }
}
