import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Urbanist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "I mendly",
  description: "Servicios del hogar con proveedores verificados, anticipo protegido y garantía.",
  applicationName: "I mendly",
  // iPhone: al agregarla a la pantalla de inicio abre sin la barra del navegador
  appleWebApp: {
    capable: true,
    title: "I mendly",
    statusBarStyle: "default",
  },
};

// Color de la barra del sistema y uso de toda la pantalla en teléfonos con muesca
export const viewport: Viewport = {
  themeColor: "#ECE9E3",
  viewportFit: "cover",
};

import { Splash } from "@/components/Splash";
import { DevModeBanner } from "@/components/DevBypass";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-MX"
      className={`${geistSans.variable} ${geistMono.variable} ${urbanist.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Splash />
        {children}
        <DevModeBanner />
      </body>
    </html>
  );
}
