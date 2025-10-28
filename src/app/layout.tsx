import type { Metadata, Viewport } from "next"; // <-- Import Viewport
import { Inter } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { Toaster } from "@/components/ui/sonner"; // <-- Import Toaster

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pool Villa Backoffice",
  description: "Backoffice management for Pool Villa.",
  manifest: "/manifest.json",
  applicationName: "PV Backoffice",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PV Backoffice",
  },
  formatDetection: {
    telephone: false,
  },
};

// Add Viewport for PWA theme color and other mobile settings
export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};
// -----------------------------


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>{children}</QueryProvider>
          <Toaster richColors position="top-center" /> 
        </ThemeProvider>
      </body>
    </html>
  );
}