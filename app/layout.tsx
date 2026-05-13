import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SAHA",
  description: "Your personal AI companion with memory.",
  icons: { icon: "/saha-logo.png", apple: "/saha-logo.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "SAHA" },
};

export const viewport: Viewport = {
  themeColor: "#0B0B0F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`dark ${inter.variable}`}>
      <body className="font-sans antialiased bg-base text-text-primary">
        {children}
      </body>
    </html>
  );
}