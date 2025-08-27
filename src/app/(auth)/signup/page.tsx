"use client";

import Form from "@/components/Form";
import { useAuth } from "@/contexts/authContext";
import useForm, { FormField } from "@/hooks/useForm";
import { Box,  Typography, Divider, Button, styled } from "@mui/material";

interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
}

const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  maxWidth: "320px",
  height: "52px",
  marginTop: theme.spacing(2),
  borderRadius: "999em",
  textTransform: "none",
}));

export default function SignupPage() {
  const { register } = useAuth();

  const registerFields: FormField<RegisterForm>[] = [
    {
      id: "email",
      label: "E-mail",
      type: "email",
      variant: "outlined",
      fullWidth: true,
      required: true,
      autoComplete: "email",
    },
    {
      id: "password",
      label: "Senha",
      type: "password",
      variant: "outlined",
      fullWidth: true,
      required: true,
      autoComplete: "new-password",
    },
    {
      id: "confirmPassword",
      label: "Confirmar Senha",
      type: "password",
      variant: "outlined",
      fullWidth: true,
      required: true,
      autoComplete: "new-password",
      validations: [
        {
          errorMessage: "As senhas não coincidem.",
          validationCallback: (value, formValues) => {
            return value !== formValues["password"];
          },
        },
      ],
    },
  ];

  const registerForm = useForm<RegisterForm>({
    fields: registerFields,
    submitCallback: async (formValues) => {
      try {
        const response = await register(
          formValues.email,
          formValues.password,
          formValues.confirmPassword
        );
        console.log("REGISTER RESPONSE PAGE: ", response);
      } catch (error) {
        console.error("REGISTER ERROR PAGE: ", error);
      }
    },
  });

  return (
    <>
      <Typography variant="h4" fontWeight="400" align="center">
        Criar usuário
      </Typography>
      <Typography
        variant="subtitle1"
        gutterBottom
        align="center"
        color="textSecondary"
        fontSize={16}
        fontWeight={300}
        mb={3}
      >
        Cadastre-se para otimizar seu currículo e<br />
        se candidatar às vagas.
      </Typography>
      <Form
        fields={registerFields}
        formValues={registerForm.formValues}
        canSubmit={registerForm.canSubmit}
        handleChange={registerForm.handleChange}
        handleSubmit={registerForm.handleSubmit}
        formError={registerForm.formError}
        submitLabel="Continuar"
      />

      <Box
        sx={{
          display: "flex",
          alignContent: "center",
          gap: 1,
          width: "100%",
          maxWidth: "320px",
        }}
      >
        <Divider
          component="div"
          sx={{ width: "calc(50% - 20px)", alignSelf: "center" }}
        />
        <Typography
          variant="caption"
          color="textSecondary"
          align="center"
          sx={{ userSelect: "none" }}
        >
          ou
        </Typography>
        <Divider
          component="div"
          sx={{ width: "calc(50% - 20px)", alignSelf: "center" }}
        />
      </Box>

      <StyledButton variant="outlined" href="/signin" color="primary">
        Já tenho uma conta
      </StyledButton>
    </>
  );
}
