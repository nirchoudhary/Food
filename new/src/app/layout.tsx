import type { Metadata } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import { Suspense } from "react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { YourShafeChat } from "@/components/chat/YourShafeChat";
import { OrderProvider } from "@/context/OrderContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TAJ — Dining After Dark",
  description:
    "Where Time Slows. And Senses Wake. Experience curated late-night dining with seamless table ordering and live kitchen tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${poppins.variable} h-full dark`}
    >
      <body className="min-h-full bg-[#090706] text-[#f4ece0] font-sans antialiased">
        <MotionProvider>
          <ThemeProvider>
            <OrderProvider>
              {children}
              <Suspense fallback={null}>
                <YourShafeChat />
              </Suspense>
            </OrderProvider>
          </ThemeProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
