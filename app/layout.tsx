import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vivid QR Studio",
  description: "A vibrant QR code generator for URL, text, WiFi, and vCard exports.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
