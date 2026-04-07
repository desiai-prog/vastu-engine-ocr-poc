import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Vāstu Analyser",
  description: "Generate your home's Vāstu report",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-[#020409] text-gray-100 antialiased font-[family-name:var(--font-inter)]">
        {children}
      </body>
    </html>
  );
}
