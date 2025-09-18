import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner"; // <-- 1. IMPORT Toaster dari sonner

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "GoLaris POS",
  description: "Aplikasi Kasir Sederhana untuk UMKM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
        <Toaster richColors /> {/* <-- 2. TAMBAHKAN Toaster di sini */}
      </body>
    </html>
  );
}