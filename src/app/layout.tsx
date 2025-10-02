import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import theme from "./theme";
import { AuthProvider } from "@/contexts/authContext";

import "react-day-picker/style.css";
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
            <AuthProvider>
              <ModalProvider>
                  <div
                    // sx={{
                    //   display: "flex",
                    //   backgroundImage:
                    //     "linear-gradient(135deg, rgba(81, 81, 81, 0.5), rgba(0, 0, 0, 0.5))",
                    //   backgroundSize: "cover",
                    //   backgroundRepeat: "no-repeat",
                    // }}
                    className="min-h-screen flex flex-col bg-gray-900 text-white"
                  >
                    {children}
                  </div>
                <GenericModal />
              </ModalProvider>
            </AuthProvider>
      </body>
    </html>
  );
}
