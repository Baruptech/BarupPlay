
import type { Metadata, Viewport } from "next";
import "./globals.css";

import InstallPrompt from "@/components/InstallPrompt";

export const metadata: Metadata = {
  title: {
    default: "BarupPlay",
    template: "%s | BarupPlay",
  },

  description:
    "Discover music, explore artists and enjoy your personal music experience with BarupPlay.",

  applicationName: "BarupPlay",

  manifest: "/manifest.json",

  appleWebApp: {
    capable: true,
    title: "BarupPlay",
    statusBarStyle: "black-translucent",
  },

  icons: {
    icon: [
      {
        url: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],

    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#031C13",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#031C13] text-white antialiased">
        {children}

        <InstallPrompt />
      </body>
    </html>
  );
}
