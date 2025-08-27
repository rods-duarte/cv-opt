"use client";

import { Box, Typography, styled, alpha } from "@mui/material";

import ButtonMUI from "@mui/material/Button";
import theme from "../theme";

const StyledButton = styled(ButtonMUI)(({ theme }) => ({
  width: "30%",
  height: "50px",
  marginTop: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  backdropFilter: "blur(25px)",
  border: "1px solid",
  borderColor: theme.palette.divider,
  boxShadow: theme.shadows[1],
  backgroundColor: alpha(theme.palette.primary.main, 0.7),
}));

export default function Home() {
  return (
    <Box sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
    }}>
      {/* // section 1 */}
      <Box
        sx={{
          padding: 4,
          width: "100%",
          height: "calc(100vh - 64px)",
          marginTop: "80px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        <Typography variant="h3" fontWeight="bold" align="center" width="80%">
          Otimize seu currículo para a
        </Typography>
        <Typography
          variant="h3"
          fontWeight="bold"
          align="center"
          width="80%"
          color="primary"
        >
          próxima vaga
        </Typography>
        <Typography
          variant="subtitle1"
          gutterBottom
          align="center"
          color="textSecondary"
          fontSize={20}
          width="80%"
          sx={{ marginTop: 2 }}
        >
          Adapte seu currículo para cada candidatura e aumente suas chances de
          sucesso. Cada vaga é única, seu CV também deveria ser.
        </Typography>

        <StyledButton variant="contained" color="primary" sx={{ textTransform: 'none', fontSize: 18, marginTop: theme.spacing(8) }}>
          Criar novo curriculo otimizado
        </StyledButton>
      </Box>

      {/* // section 2 */}
      <Box
        sx={{
          padding: 4,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="h4" fontWeight="bold" width="80%">
          Suas Candidaturas ativas
        </Typography>
        <Typography
          variant="subtitle1"
          gutterBottom
          color="textSecondary"
          fontSize={20}
          width="80%"
        >
          Acompanhe suas candidaturas e veja como seu currículo se destaca em
          cada uma delas.
        </Typography>
      </Box>
    </Box>
  );
}
