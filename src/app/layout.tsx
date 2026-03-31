import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cuencasantalucia.uy"),
  title: "Cuenca Santa Lucía",
  description:
    "Visualización en tiempo real del estado hídrico, la lluvia y la recuperación de la cuenca del río Santa Lucía.",
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="es-UY">
      <Analytics />
      <body>
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
