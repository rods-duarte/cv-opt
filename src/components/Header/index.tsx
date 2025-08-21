'use client';

import { AppBar, Toolbar, Box, styled, Typography } from "@mui/material";
import DescriptionIcon from '@mui/icons-material/Description';
import { alpha } from "@mui/material/styles";

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexShrink: 0,
  borderRadius: theme.shape.borderRadius,
  backdropFilter: "blur(25px)",
  border: "1px solid",
  borderColor: theme.palette.divider,
  backgroundColor: alpha(theme.palette.background.paper, 0.5),
  boxShadow: theme.shadows[1],
  padding: "8px",
  margin: theme.spacing(1),
}));

const Header = () => {
  return (
    <Box sx={{ flexGrow: 1 }}>
        <AppBar position="sticky" color="transparent" elevation={0}>
            <StyledToolbar>
                <DescriptionIcon sx={{ color: 'primary.main', marginRight: 1 }} />
                <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                    Optimize CVS
                </Typography>
            </StyledToolbar>
        </AppBar>
    </Box>
  );
};

export default Header;