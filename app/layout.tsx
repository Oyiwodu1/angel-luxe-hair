import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Angel Luxe Hair | Luxury Wigs & Hair",
  description: "Discover beautifully crafted luxury wigs and premium hair essentials at Angel Luxe Hair."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}