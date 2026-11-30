/* eslint-disable @next/next/no-sync-scripts -- saved theme must be restored before first paint */
import type { Metadata, Viewport } from "next";
import { Archivo, Inter, JetBrains_Mono } from "next/font/google";
import { AppProvider } from "@/components/shell/app-provider";
import { AppShell } from "@/components/shell/app-shell";
import "./globals.css";
import "./components.css";

const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  variable: "--archivo",
  axes: ["wdth"],
});
const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--jetbrains" });

export const metadata: Metadata = {
  title: "PAMOJA Fan Register",
  description:
    "Register a match ticket and phone number so organizers can reach you if something happens at the stadium.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0B6B4F" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1411" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${inter.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script src="/theme-init.js" />
      </head>
      <body>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
