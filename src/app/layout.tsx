import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { Box, ThemeProvider } from "@mui/material";
import theme from "./theme";

import { AuthProvider } from "@/contexts/authContext";

import Sidebar from "@/components/Sidebar";

import "./globals.css";
import { ModalProvider } from "@/contexts/modalContext";
import GenericModal from "@/components/GenericModal";

const roboto = Roboto({
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "Optimize CV",
  description: "Create better CV with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable}`}>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <AuthProvider>
              <ModalProvider>
                <Box
                  sx={{
                    display: "flex",
                    backgroundImage: 'linear-gradient(135deg, rgba(81, 81, 81, 0.5), rgba(0, 0, 0, 0.5))',
                    backgroundSize: 'cover',
                    backgroundRepeat: 'no-repeat',
                  }}
                >
                  <Sidebar />
                  {children}
                </Box>
                <GenericModal />
              </ModalProvider>
            </AuthProvider>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
