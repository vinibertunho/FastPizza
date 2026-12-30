import type { Metadata, Viewport } from "next";
import ClientProviders from "../src/components/ClientProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fast Pizza | Peça online",
  description: "Escolha seus sabores favoritos no cardápio da Fast Pizza.",
  applicationName: "Fast Pizza",
  appleWebApp: { capable: true, title: "Fast Pizza", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4ed" },
    { media: "(prefers-color-scheme: dark)", color: "#151c17" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" suppressHydrationWarning><body><ClientProviders>{children}</ClientProviders></body></html>;
}
