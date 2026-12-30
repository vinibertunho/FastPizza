import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Fast Pizza",
    short_name: "Fast Pizza",
    description: "Peça pizzas e acompanhe seus pedidos na Fast Pizza.",
    start_url: "/cardapio",
    scope: "/",
    display: "standalone",
    background_color: "#f5f4ed",
    theme_color: "#38634b",
    lang: "pt-BR",
    icons: [
      { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/pwa/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
