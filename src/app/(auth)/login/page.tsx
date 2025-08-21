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
import api from "@/api";

const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  height: "48px",
  marginTop: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  fontWeight: 600,
  fontSize: 18,
}));

export default function LoginPage() {
  return (
    <Box
      sx={{
        padding: 0,
        width: "100%",
        minHeight: "fit-content",
        height: "calc(100vh - 64px)",
        marginTop: "80px",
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
          padding: 5,
          minWidth: 350,
          maxWidth: 600,
          width: "calc(50% - 4px)",
          height: "100%",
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
        >
          <TextField
            label="E-mail"
            type="email"
            variant="outlined"
            fullWidth
            required
            autoComplete="email"
          />
          <TextField
            label="Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="current-password"
          />
          <StyledButton variant="contained" type="submit" color="primary">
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
          onClick={() => {
            api.signInWithGoogle();
          }}
        >
          <GoogleIcon sx={{ marginRight: 1, color: "#EA4335" }} />
          Continuar com o Google
        </StyledButton>
      </Card>

      {/* Register Card  */}
      <Card
        sx={{
          padding: 5,
          minWidth: 350,
          maxWidth: 600,
          width: "calc(50% - 4px)",
          height: "100%",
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
        >
          <TextField
            label="E-mail"
            type="email"
            variant="outlined"
            fullWidth
            required
            autoComplete="email"
          />
          <TextField
            label="Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="new-password"
          />
          <TextField
            label="Confirmar Senha"
            type="password"
            variant="outlined"
            fullWidth
            required
            autoComplete="new-password"
          />
          <StyledButton variant="contained" type="submit" color="primary">
            Cadastrar
          </StyledButton>
        </Box>
      </Card>
    </Box>
  );
}
