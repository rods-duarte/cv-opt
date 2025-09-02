"use client";

import {
  Box,
  CssBaseline,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  styled,
  useTheme,
  Typography,
} from "@mui/material";
import * as Icons from "@mui/icons-material";
import MenuIcon from "@mui/icons-material/Menu";
import React from "react";
import Image from "next/image";
import Button from "../Button";
import { AppBar, StyledDrawer, StyledList, StyledToolbar } from "./style";
import { useAuth } from "@/contexts/authContext";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";

const navigation = [
  { text: "Home", icon: <Icons.Home /> },
  { text: "Nova Candidatura", icon: <Icons.AddCircle /> },
  { text: "Dashboard", icon: <Icons.Dashboard /> },
];

const SidebarHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const Sidebar = () => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const { user } = useAuth();
  console.log("🚀 ~ Sidebar ~ user:", user)

  const handleDrawerToggle = () => {
    setOpen((state) => !state);
  };

  const userSettings = user?.userId ? (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <AccountCircleIcon fontSize="large" />
    </Box>
  ) : (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Button
        variant="contained"
        color="primary"
        size="small"
        sx={{ height: 35 }}
        href="/signin"
      >
        <Typography variant="body2" sx={{ textTransform: "none" }}>
          Log in
        </Typography>
      </Button>
      <Button
        variant="outlined"
        color="primary"
        size="small"
        sx={{ height: 35 }}
        href="/signup"
      >
        <Typography variant="body2" sx={{ textTransform: "none" }}>
          Sign up
        </Typography>
      </Button>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        borderRadius: theme.shape.borderRadius,
        margin: theme.spacing(1),
      }}
    >
      <CssBaseline />
      <AppBar position="fixed" color="transparent" open={open}>
        <StyledToolbar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Image src="/logo_white.png" alt="Logo" width={25} height={25} />
            <Typography
              variant="h6"
              component="div"
              sx={{ flexGrow: 1, fontWeight: 500, fontSize: 16 }}
            >
              resume AI
            </Typography>
          </Box>
          {userSettings}
        </StyledToolbar>
      </AppBar>
      <StyledDrawer variant="permanent" open={open}>
        <SidebarHeader>
          <IconButton onClick={handleDrawerToggle}>
            {open ? (
              <MenuIcon />
            ) : (
              <MenuIcon sx={{ transform: "rotate(180deg)" }} />
            )}
          </IconButton>
        </SidebarHeader>
        <Divider />
        <StyledList>
          {navigation.map(({ text, icon }) => (
            <ListItem
              key={text}
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ListItemButton
                sx={[
                  {
                    minHeight: 48,
                    px: 0,
                  },
                  open
                    ? {
                        justifyContent: "initial",
                      }
                    : {
                        justifyContent: "center",
                      },
                ]}
              >
                <ListItemIcon
                  sx={[
                    {
                      minWidth: 0,
                      justifyContent: "center",
                    },
                    open
                      ? {
                          mr: 3,
                        }
                      : {
                          mr: "auto",
                        },
                  ]}
                >
                  {icon}
                </ListItemIcon>
                <ListItemText
                  primary={text}
                  sx={[
                    open
                      ? {
                          opacity: 1,
                        }
                      : {
                          opacity: 0,
                        },
                  ]}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </StyledList>
      </StyledDrawer>
    </Box>
  );
};

export default Sidebar;
