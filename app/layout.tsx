import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { FloatingContact } from "@/components/FloatingContact";

export const metadata: Metadata = {
  metadataBase: new URL("https://anas-bake.getmoddevice.workers.dev"),
  title:
    "Anas Bake — Homemade Cakes, Ice Creams & Chocolates | Khurushkul & Cox's Bazar",
  description:
    "Order fresh homemade cakes, chilled ice cream tubs, and artisanal chocolates across Khurushkul and Cox's Bazar, Bangladesh. Zero-fee instant WhatsApp ordering.",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/logo.png", sizes: "256x256", type: "image/png" },
    ],
    apple: [{ url: "/logo.png", sizes: "256x256", type: "image/png" }],
  },
  openGraph: {
    title: "Anas Bake — Homemade Cakes, Ice Creams & Chocolates",
    description:
      "Fresh homemade cakes, ice cream tubs, and artisanal chocolates in Khurushkul & Cox's Bazar, Bangladesh.",
    url: "/",
    siteName: "Anas Bake",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 256,
        height: 256,
        alt: "Anas Bake 3D Brand Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Anas Bake — Homemade Cakes, Ice Creams & Chocolates",
    description:
      "Fresh homemade cakes, ice cream tubs, and artisanal chocolates in Khurushkul & Cox's Bazar.",
    images: ["/logo.png"],
  },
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
