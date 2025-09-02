import { Box, alpha, Typography } from "@mui/material";

interface Props {
  title: string;
  count: number | string;
  icon: React.ReactNode;
}

export default function Counter({ title, count, icon }: Readonly<Props>) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "center",
        gap: 1,
        padding: 2,
        borderRadius: 2,
        border: "1px solid",
        backdropFilter: "blur(25px)",
        boxShadow: (theme) => theme.shadows[1],
        backgroundColor: (theme) => alpha(theme.palette.background.paper, 0.5),
        borderColor: (theme) => theme.palette.divider,
        width: 200,
        height: 100,
      }}
    >
      <Typography variant="body1" color="text.secondary">
        {title}
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {icon}
        <Typography
          variant="h4"
          component="div"
          fontWeight="bold"
          fontSize={26}
        >
          {count}
        </Typography>
      </Box>
    </Box>
  );
}
