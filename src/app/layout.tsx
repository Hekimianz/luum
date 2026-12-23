import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "@/features/cart/cart-provider";
import "@/styles/globals.css";

const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--manrope",
});

const cormorant = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--cormorant",
});

export const metadata: Metadata = {
  title: "LUUM — Diseño con raíces",
  description: "Macetas de diseño mexicano inspiradas en formas orgánicas. Hechas bajo pedido en la Ciudad de México.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${manrope.variable} ${cormorant.variable}`}>
      <body><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
