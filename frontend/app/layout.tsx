import type { Metadata } from "next";
import ClientProviders from "../src/components/ClientProviders";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fast Pizza | Peça online",
  description: "Escolha seus sabores favoritos no cardápio da Fast Pizza.",
  applicationName: "Fast Pizza",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR" suppressHydrationWarning><body><ClientProviders>{children}</ClientProviders></body></html>;
}
