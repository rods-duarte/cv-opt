"use client";

import {
  Box,
  CssBaseline,
  CSSObject,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  styled,
  Theme,
  Toolbar,
  useTheme,
  Typography,
} from "@mui/material";
import * as Icons from "@mui/icons-material";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import MuiDrawer from "@mui/material/Drawer";
import MenuIcon from "@mui/icons-material/Menu";
import DescriptionIcon from '@mui/icons-material/Description';
import { alpha } from "@mui/material/styles";
import React from "react";
import Image from "next/image";

const sidebarWidth = 240;

const navigation = [
  { text: "Home", icon: <Icons.Home /> },
  { text: "Nova Candidatura", icon: <Icons.AddCircle /> },
  { text: "Dashboard", icon: <Icons.Dashboard /> },
];

const openedMixin = (theme: Theme): CSSObject => ({
  width: sidebarWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme: Theme): CSSObject => ({
  width: `calc(${theme.spacing(7)} + 1px)`,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
});

const SidebarHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})<AppBarProps>(({ theme }) => ({
  boxShadow: 'none',
  zIndex: theme.zIndex.drawer,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  marginLeft: sidebarWidth,
  margin: theme.spacing(1),
  width: `calc(100% - ${theme.spacing(7)} + 1px - ${theme.spacing(3)})`,
  variants: [
    {
      props: ({ open }) => open,
      style: {
        width: `calc(100% - ${sidebarWidth}px - ${theme.spacing(3)})`,
        transition: theme.transitions.create(["width", "margin"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexShrink: 0,
  borderRadius: theme.shape.borderRadius,
  border: "1px solid",
  backdropFilter: "blur(25px)",
  backgroundColor: alpha(theme.palette.background.paper, 0.5),
  borderColor: theme.palette.divider,
  padding: "8px",
}));

const StyledDrawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme }) => ({
  width: sidebarWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  "& .MuiDrawer-paper": {
    borderRadius: theme.shape.borderRadius,
    margin: theme.spacing(1),
    border: "1px solid",
    borderColor: theme.palette.divider,
    height: `calc(100vh - ${theme.spacing(2)})`,
    backdropFilter: "blur(25px)",
    boxShadow: theme.shadows[1],
    backgroundColor: alpha(theme.palette.background.paper, 0.5),
  },
  variants: [
    {
      props: ({ open }) => open,
      style: {
        ...openedMixin(theme),
        "& .MuiDrawer-paper": openedMixin(theme),
      },
    },
    {
      props: ({ open }) => !open,
      style: {
        ...closedMixin(theme),
        "& .MuiDrawer-paper": closedMixin(theme),
      },
    },
  ],
}));

// remove margin & padding from List component and List items
const StyledList = styled(List)(({ theme }) => ({
    margin: 0,
    padding: theme.spacing(0),
    "& .MuiListItem-root": {
        padding: theme.spacing(0),
        margin: 0,
    },
    "& .MuiListItemButton-root": {
        paddingLeft: theme.spacing(2),
    }
}));

const Sidebar = () => {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);

  const handleDrawerToggle = () => {
    setOpen((state) => !state);
  };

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
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 500, fontSize: 16 }}>
              resume AI
            </Typography>
          </Box>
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
          {navigation.map(({text, icon}) => (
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
