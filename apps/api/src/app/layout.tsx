import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wayfare API",
  description: "Door-to-door international travel ETA engine",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
