import { styled, Button } from "@mui/material";

export const StyledButton = styled(Button)(({ theme }) => ({
  width: "100%",
  height: "48px",
  marginTop: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  fontWeight: 600,
  fontSize: 18,
}));