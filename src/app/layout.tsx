import type { Metadata } from "next";
import localFont from "next/font/local";
import ActingStaffProvider from "@/components/ActingStaffProvider";
import AppHeader from "@/components/AppHeader";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "KYC User Management",
  description: "Dashboard for reviewing customer KYC status and account permissions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ActingStaffProvider>
          <AppHeader />
          {children}
        </ActingStaffProvider>
      </body>
    </html>
  );
}
