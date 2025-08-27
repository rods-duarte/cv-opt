"use client";

import { Box, Typography, Button, styled, Divider } from "@mui/material";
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

const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  maxWidth: "320px",
  height: "52px",
  marginTop: theme.spacing(2),
  borderRadius: "999em",
  textTransform: "none",
}));

export default function LoginPage() {
  const { login } = useAuth();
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

  return (
    <>
      <Typography variant="h4" fontWeight="400" align="center">
        Faça login para continuar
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
        Acesse sua conta para otimizar seu currículo e <br />
        se candidatar às vagas.
      </Typography>
      <Form
        fields={loginFields}
        formValues={loginForm.formValues}
        canSubmit={loginForm.canSubmit}
        handleChange={loginForm.handleChange}
        handleSubmit={loginForm.handleSubmit}
        formError={loginForm.formError}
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

      <StyledButton
        variant="outlined"
        sx={{
          // background: "#fff",
          color: "#fff",
          boxShadow: theme.shadows[1],
          border: "1px solid #555",
          textTransform: "none",
          "&:hover": {
            background: "#232323",
            border: "1px solid #eee",
          },
        }}
        onClick={() => {}}
      >
        <GoogleIcon
          sx={{
            marginRight: 1,
            color: "#EA4335",
            position: "absolute",
            left: 16,
          }}
        />
        Continuar com o Google
      </StyledButton>
      <StyledButton variant="outlined" href="/signup" color="primary">
        Criar nova conta
      </StyledButton>
    </>
  );
}
