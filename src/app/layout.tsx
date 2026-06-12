import type { Metadata } from "next";
import { Roboto } from "next/font/google";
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
                    className="min-h-screen flex flex-col  text-white"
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
