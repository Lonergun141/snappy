import type { Metadata, Viewport } from "next";
import { Caveat, Jost } from "next/font/google";
import "./globals.css";

const jost = Jost({ variable: "--font-jost", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "Snappy: a photobooth strip, sent in two halves",
  description:
    "Post your three frames today. The other person posts theirs whenever they like, and the finished strip comes back to both of you.",
};

export const viewport: Viewport = {
  themeColor: "#f2c6c2",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
