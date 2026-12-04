import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Dancing_Script,
  Emilys_Candy,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const emilysCandy = Emilys_Candy({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-emilys",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-dancing",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F8F1E6",
};

export const metadata: Metadata = {
  title: "Kuny ♥",
  description:
    "An interactive birthday letter, animated memory gallery, and birthday guestbook made for Kuny.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${emilysCandy.variable} ${cormorant.variable} ${dancingScript.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#F4EFE9] text-ink selection:bg-burgundy/15 selection:text-burgundy">
        {children}
      </body>
    </html>
  );
}
