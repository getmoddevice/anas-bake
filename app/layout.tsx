import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { FloatingContact } from "@/components/FloatingContact";

export const metadata: Metadata = {
  title: "Anas Bake — Homemade Cakes, Ice Creams & Chocolates | Khurushkul & Cox's Bazar",
  description:
    "Order fresh homemade cakes, chilled ice cream tubs, and artisanal chocolates across Khurushkul and Cox's Bazar, Bangladesh. Zero-fee instant WhatsApp ordering.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body className="flex min-h-screen flex-col bg-cream font-sans text-cocoa">
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <FloatingContact />
        </AppProvider>
      </body>
    </html>
  );
}
