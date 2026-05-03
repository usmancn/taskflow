import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "TaskFlow — Kanban Proje Yönetimi",
  description:
    "Ekibinizle görevlerinizi sürükle-bırak Kanban tahtasında yönetin. TaskFlow ile projenizi organize edin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} h-full`}>
      <body className="min-h-full bg-slate-950 text-white antialiased">{children}</body>
    </html>
  );
}
