import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes, Inter, Pinyon_Script } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
});

const pinyonScript = Pinyon_Script({
  variable: "--font-pinyon-script",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Invitaciones",
    template: "%s",
  },
  description: "Invitaciones web personalizadas para bodas y eventos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${cormorant.variable} ${greatVibes.variable} ${pinyonScript.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-ivory font-sans text-ink">{children}</body>
    </html>
  );
}
