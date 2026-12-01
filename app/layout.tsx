import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThreadProvider } from "@/components/ThreadProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Red String Theory — Some strangers were always meant to meet",
  description:
    "An AI-powered platform for unexpected human connections, built on the philosophy of the red thread of fate.",
};

export const viewport: Viewport = {
  themeColor: "#FAF7F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain">
        <ThreadProvider>
          <AppShell>{children}</AppShell>
        </ThreadProvider>
      </body>
    </html>
  );
}
