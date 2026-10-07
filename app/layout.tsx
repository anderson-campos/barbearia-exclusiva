import type { Metadata } from "next";
import { establishment } from "@/config/establishment";
import "./globals.css";

export const metadata: Metadata = {
  title: establishment.name,
  description: establishment.subheadline,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = establishment.theme;

  const themeStyle = {
    "--color-primary": t.colorPrimary,
    "--color-primary-dark": t.colorPrimaryDark,
    "--color-background": t.colorBackground,
    "--color-surface": t.colorSurface,
    "--color-surface-2": t.colorSurface2,
    "--color-text-main": t.colorTextMain,
    "--color-text-muted": t.colorTextMuted,
    "--color-border": t.colorBorder,
    "--font-heading": t.fontHeading,
    "--font-body": t.fontBody,
    "--radius-card": t.radiusCard,
  } as React.CSSProperties;

  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={themeStyle} className="bg-background text-text-main font-body">
        {children}
      </body>
    </html>
  );
}