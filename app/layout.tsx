import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fresher Welcome - King & Queen Selection",
  description: "Vote once each for King, Queen, Best Couple, Best Popular (Male), Best Popular (Female), Best Outfit (Male), and Best Outfit (Female).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-white">{children}</body>
    </html>
  );
}
