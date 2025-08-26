"use client";

import {
  Box,
  Typography,
  Button,
  styled,
  Card,
  alpha,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import theme from "../../theme";
import { useAuth } from "@/contexts/authContext";
import { useModal } from "@/contexts/modalContext";
import Form from "@/components/Form";
import useForm, { FormField } from "@/hooks/useForm";

interface LoginForm {
  email: string;
  password: string;
}

interface RegisterForm extends LoginForm {
  confirmPassword: string;
}

const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  height: "48px",
  marginTop: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  fontWeight: 600,
  fontSize: 18,
}));

export default function LoginPage() {
  const { login, register } = useAuth();
  const { openErrorModal, openLoadingModal, closeModal } = useModal();

  const loginFields: FormField<LoginForm>[] = [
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
      autoComplete: "current-password",
    },
  ];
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
        }
      ]
    },
  ];

  const loginForm = useForm<LoginForm>({
    fields: loginFields,
    submitCallback: async (formValues) => {
      try {
        openLoadingModal();
        const response = await login(formValues.email, formValues.password);
        console.log("LOGIN RESPONSE PAGE: ", response);
        if (!response) {
          openErrorModal(
            "Credenciais inválidas. Verifique seu e-mail e senha.",
            "Erro ao entrar"
          );
        } else {
          closeModal();
        }
      } catch (error) {
        console.error("LOGIN ERROR PAGE: ", error);
        openErrorModal(
          "Erro ao entrar. Tente novamente mais tarde.",
          "Erro ao entrar"
        );
      }
    },
  });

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
    <Box
      sx={{
        padding: 0,
        width: "100%",
        minHeight: "fit-content",
        height: "calc(100vh - 64px)",
        marginTop: "70px",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        marginRight: 1,
        justifyContent: "space-between",
      }}
    >
      {/* Login Card */}
      <Card
        sx={{
          padding: 2,
          minWidth: 350,
          maxWidth: 600,
          width: "calc(50% - 4px)",
          height: "calc(100% - 30px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          backdropFilter: "blur(25px)",
          border: "1px solid",
          borderColor: theme.palette.divider,
          backgroundColor: alpha(theme.palette.background.paper, 0.5),
          boxShadow: theme.shadows[1],
          overflow: "hidden",
          zIndex: 1,
          backgroundImage: "none",
        }}
        color="transparent"
      >
        <Typography variant="h4" fontWeight="bold" align="center" mb={2}>
          Faça login para continuar
        </Typography>
        <Typography
          variant="subtitle1"
          gutterBottom
          align="center"
          color="textSecondary"
          fontSize={18}
          mb={3}
        >
          Acesse sua conta para otimizar seu currículo e se candidatar às vagas.
        </Typography>
        <Form
          fields={loginFields}
          formValues={loginForm.formValues}
          canSubmit={loginForm.canSubmit}
          handleChange={loginForm.handleChange}
          handleSubmit={loginForm.handleSubmit}
          formError={loginForm.formError}
          submitLabel="Entrar"
        />

        <Typography
          variant="body2"
          align="center"
          color="textSecondary"
          mt={3}
          mb={1}
        >
          ou
        </Typography>
        <StyledButton
          variant="contained"
          sx={{
            background: "#fff",
            color: "#222",
            boxShadow: theme.shadows[1],
            border: "1px solid #eee",
            textTransform: "none",
            fontSize: 18,
          }}
          onClick={() => {}}
        >
          <GoogleIcon sx={{ marginRight: 1, color: "#EA4335" }} />
          Continuar com o Google
        </StyledButton>
      </Card>

      {/* Register Card  */}
      <Card
        sx={{
          padding: 2,
          minWidth: 350,
          maxWidth: 600,
          width: "calc(50% - 4px)",
          height: "calc(100% - 30px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          backdropFilter: "blur(25px)",
          border: "1px solid",
          borderColor: theme.palette.divider,
          backgroundColor: alpha(theme.palette.background.paper, 0.5),
          boxShadow: theme.shadows[1],
          overflow: "hidden",
          zIndex: 1,
          backgroundImage: "none",
        }}
        color="transparent"
      >
        <Typography variant="h4" fontWeight="bold" align="center" mb={2}>
          Crie sua conta
        </Typography>
        <Typography
          variant="subtitle1"
          gutterBottom
          align="center"
          color="textSecondary"
          fontSize={18}
          mb={3}
        >
          Cadastre-se para otimizar seu currículo e se candidatar às vagas.
        </Typography>
        <Form
          fields={registerFields}
          formValues={registerForm.formValues}
          canSubmit={registerForm.canSubmit}
          handleChange={registerForm.handleChange}
          handleSubmit={registerForm.handleSubmit}
          formError={registerForm.formError}
          submitLabel="Cadastrar"
        />
      </Card>
    </Box>
  );
}
