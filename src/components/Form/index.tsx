import { Box, TextField, Typography } from "@mui/material";
import { StyledButton } from "./style";
import { FormError, FormField, FormState } from "@/hooks/useForm";

interface Props<T> {
  fields: FormField<T>[];
  formError: FormError | null;
  submitLabel: string;
  disabled?: boolean;
  extraContent?: React.ReactNode;

  formValues: T;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  canSubmit: boolean;
}

export default function Form<T extends FormState>({
  fields,
  formValues,
  formError,
  submitLabel,
  handleChange,
  handleSubmit,
  canSubmit,
  disabled,
  extraContent,
}: Readonly<Props<T>>) {
  const formFieldComponents = fields.map((field) => (
    <TextField
      key={String(field.id)}
      name={String(field.id)}
      label={field.label}
      type={field.type}
      variant={field.variant}
      fullWidth={field.fullWidth}
      required={field.required}
      autoComplete={field.autoComplete}
      value={formValues[field.id] || ""}
      onChange={handleChange}
      error={formError?.fieldId === field.id}
      slotProps={{ inputLabel: { shrink: true } }}
      sx={{
        height: "52px",
        borderRadius: "999em",
        "& .MuiOutlinedInput-root, & .MuiOutlinedInput-input": {
          height: "52px",
          borderRadius: "999em",
        },
      }}
    />
  ));

  return (
    <Box
      component="form"
      sx={{
        width: "100%",
        maxWidth: "320px",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
      color="transparent"
      onSubmit={handleSubmit}
    >
      {formFieldComponents}

      <Box>
        <StyledButton
          variant="contained"
          type="submit"
          color="primary"
          disabled={disabled || !canSubmit}
          sx={{ textTransform: "none" }}
        >
          {submitLabel}
        </StyledButton>

        <Typography variant="body2" color="error" sx={{ minHeight: "1.5em" }}>
          {formError?.message}
        </Typography>
      </Box>

      {extraContent}
    </Box>
  );
}
