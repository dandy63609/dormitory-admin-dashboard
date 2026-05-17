import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kos Martinos OS",
  description: "Kos Martinos OS UI shell",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <div className="min-h-screen bg-background text-foreground sm:p-6">
          <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col overflow-hidden border-border bg-surface shadow-shell sm:min-h-[calc(100vh-3rem)] sm:rounded-panel sm:border md:flex-row">
            <Sidebar />
            <section className="flex min-w-0 flex-1 flex-col bg-surface">
              {children}
            </section>
          </main>
        </div>
      </body>
    </html>
  );
}
