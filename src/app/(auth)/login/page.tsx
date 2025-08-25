"use client";

import {
  Box,
  Typography,
  Button,
  styled,
  TextField,
  Card,
  alpha,
} from "@mui/material";
import GoogleIcon from "@mui/icons-material/Google";
import theme from "../../theme";
import { useAuth } from "@/contexts/authContext";
import { useState } from "react";
import { useModal } from "@/contexts/modalContext";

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
  const { openLoadingModal, openErrorModal ,closeModal } = useModal();
  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: "",
    password: "",
  });
  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    email: "",
    password: "",
    confirmPassword: "",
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
        <Box
          component="form"
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
          color="transparent"
          onSubmit={async (e) => {
            e.preventDefault();
            openLoadingModal();
            await login(loginForm.email, loginForm.password);
            closeModal();
          }}
        >
          <TextField
            label="E-mail"
            type="email"
            variant="outlined"
            fullWidth
            required
            autoComplete="email"
            value={loginForm.email}
            onChange={(e) => {
              e.preventDefault();
              setLoginForm((prev) => ({ ...prev, email: e.target.value }));
            }}
          />
          <TextField
            label="Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="current-password"
            value={loginForm.password}
            onChange={(e) => {
              e.preventDefault();
              setLoginForm((prev) => ({ ...prev, password: e.target.value }));
            }}
          />
          <StyledButton
            variant="contained"
            type="submit"
            color="primary"
            disabled={loginForm.email === "" || loginForm.password === ""}
          >
            Entrar
          </StyledButton>
        </Box>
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
        <Box
          component="form"
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
          color="transparent"
          onSubmit={async (e) => {
            e.preventDefault();
            openLoadingModal();
            try {
              const response = await register(registerForm.email, registerForm.password, registerForm.confirmPassword);
              console.log('REGISTER RESPONSE PAGE: ', response);
              closeModal();
            } catch (error) {
              console.error('REGISTER ERROR PAGE: ', error);
              closeModal();
              openErrorModal('Erro ao cadastrar. Verifique os dados e tente novamente.', 'Erro ao cadastrar');
            }
          }}
        >
          <TextField
            label="E-mail"
            type="email"
            variant="outlined"
            fullWidth
            required
            autoComplete="email"
            value={registerForm.email}
            onChange={(e) => {
              e.preventDefault();
              setRegisterForm((prev) => ({ ...prev, email: e.target.value }));
            }}
          />
          <TextField
            label="Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="new-password"
            value={registerForm.password}
            onChange={(e) => {
              e.preventDefault();
              setRegisterForm((prev) => ({ ...prev, password: e.target.value }));
            }}
          />
          <TextField
            label="Confirmar Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="new-password"
            value={registerForm.confirmPassword}
            onChange={(e) => {
              e.preventDefault();
              setRegisterForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
            }}
          />
          <StyledButton variant="contained" type="submit" color="primary" disabled={registerForm.email === "" || registerForm.password === "" || registerForm.confirmPassword === ""}>
            Cadastrar
          </StyledButton>
        </Box>
      </Card>
    </Box>
  );
}
