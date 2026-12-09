import type { Metadata } from "next";
import { roboto, spaceGrotesk } from "./fonts";
import { AuthProvider } from "@/contexts/authContext";

import "react-day-picker/style.css";
import "./globals.css";
import { ModalProvider } from "@/contexts/modalContext";
import GenericModal from "@/components/GenericModal";

export const metadata: Metadata = {
  title: "Phi",
  description: "Create better CV with AI",
  icons: {
    icon: "/logos/fibonacci-nautilus.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable} ${spaceGrotesk.variable}`}>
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
