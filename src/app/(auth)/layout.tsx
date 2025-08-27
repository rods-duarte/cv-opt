"use client";

import { Box, Card } from "@mui/material";
import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        padding: 0,
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        marginRight: 1,
        justifyContent: "center",
      }}
    >
      <Card
        sx={{
          padding: 4,
          minWidth: 350,
          maxWidth: 600,
          width: "calc(50% - 4px)",
          height: "calc(100% - 30px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          overflow: "hidden",
          zIndex: 1,
          background: "#0000",
          boxShadow: 0,
        }}
      >
        {children}
      </Card>

      
      <Box sx={{ position: 'absolute', left: 20, top: 20 }}>
        <Image src="/logo_white.png" alt="Logo" width={25} height={25} />
      </Box>
    </Box>
  );
}
