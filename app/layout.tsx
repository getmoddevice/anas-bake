import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { FloatingContact } from "@/components/FloatingContact";

export const metadata: Metadata = {
  metadataBase: new URL("https://anas-bake.getmoddevice.workers.dev"),
  title: "Anas Bake — Cake & Ice Cream Market Reference | Chattogram",
  description: "Browse cake and ice cream items with published market-price references from Chattogram sellers and retailers. Images are illustrative; listings are not Anas Bake products or order offers.",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/logo.png", sizes: "256x256", type: "image/png" },
    ],
    apple: [{ url: "/logo.png", sizes: "256x256", type: "image/png" }],
  },
  openGraph: {
    title: "Anas Bake — Cake & Ice Cream Market Reference",
    description: "Published market-price references for cakes and ice creams in Chattogram. Illustrative images; not an order catalogue.",
    url: "/",
    siteName: "Anas Bake",
    type: "website",
    images: [{ url: "/logo.png", width: 256, height: 256, alt: "Anas Bake logo" }],
  },
  twitter: {
    card: "summary",
    title: "Anas Bake — Cake & Ice Cream Market Reference",
    description: "Published market-price references for cakes and ice creams in Chattogram.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
