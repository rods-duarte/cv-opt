import { Box, TextField, Typography } from "@mui/material";
import { StyledButton } from "./style";
import { FormError, FormField } from "@/hooks/useForm";

interface Props {
  fields: FormField[];
  formError: FormError | null;
  submitLabel: string;
  disabled?: boolean;
  extraContent?: React.ReactNode;

  formValues: { [key: string]: string };
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void | Promise<void>;
  canSubmit: boolean;
}

export default function Form({
  fields,
  formValues,
  formError,
  submitLabel,
  handleChange,
  handleSubmit,
  canSubmit,
  disabled,
  extraContent,
}: Readonly<Props>) {
  const formFieldComponents = fields.map((field) => (
    <TextField
      key={field.id}
      name={field.id}
      label={field.label}
      type={field.type}
      variant={field.variant}
      fullWidth={field.fullWidth}
      required={field.required}
      autoComplete={field.autoComplete}
      value={formValues[field.id] || ""}
      onChange={handleChange}
      error={formError?.fieldId === field.id}
    />
  ));

  return (
    <Box
      component="form"
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
      color="transparent"
      onSubmit={handleSubmit}
    >
      {formFieldComponents}
      {/* space for form validation error messages */}
      
        
            <Typography
              variant="body2"
              color="error"
              sx={{ minHeight: "1.5em" }}
              minHeight={10}
              maxHeight={10}
            >
                {formError?.message}
            </Typography>
       


      <StyledButton
        variant="contained"
        type="submit"
        color="primary"
        disabled={disabled || !canSubmit}
      >
        {submitLabel}
      </StyledButton>
      {extraContent}
    </Box>
  );
}
