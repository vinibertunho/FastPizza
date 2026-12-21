import type { Metadata, Viewport } from "next";
import ClientProviders from "../src/components/ClientProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fast Pizza | Peça online",
  description: "Escolha seus sabores favoritos no cardápio da Fast Pizza.",
  applicationName: "Fast Pizza",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4ed" },
    { media: "(prefers-color-scheme: dark)", color: "#151c17" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" suppressHydrationWarning><body><ClientProviders>{children}</ClientProviders></body></html>;
}
