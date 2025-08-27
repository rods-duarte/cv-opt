import { styled, Button } from "@mui/material";

export const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  height: "52px",
  marginBottom: theme.spacing(1),
  borderRadius: "999em",
  fontWeight: 600,
  fontSize: 18,
}));