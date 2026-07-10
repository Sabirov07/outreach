import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Toaster } from "sonner";
import { getIsAuthenticated } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Outreach — Preiumly",
  description: "Internal sales & outreach platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isAuthenticated = await getIsAuthenticated();

  return (
    <html lang="en">
      <body className="flex h-screen overflow-hidden bg-[#f6f7f9] text-slate-900 antialiased">
        <Sidebar isAuthenticated={isAuthenticated} />
        <main className="flex-1 min-w-0 overflow-hidden">
          {children}
        </main>
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              color: "#0f172a",
            },
          }}
        />
      </body>
    </html>
  );
}
