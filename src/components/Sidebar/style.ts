import { CSSObject } from "@emotion/react";
import { styled, Toolbar, alpha, List, Theme } from "@mui/material";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import MuiDrawer from "@mui/material/Drawer";

const sidebarWidth = 240;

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

export const StyledToolbar = styled(Toolbar)(({ theme }) => ({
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

export const StyledDrawer = styled(MuiDrawer, {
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

export const StyledList = styled(List)(({ theme }) => ({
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

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

export const AppBar = styled(MuiAppBar, {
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