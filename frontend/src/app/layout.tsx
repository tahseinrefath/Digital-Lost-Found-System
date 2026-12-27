import type { Metadata } from "next";
import { Dancing_Script, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { I18nProvider } from "@/context/I18nContext";
import { Background3D } from "@/components/Background3D";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-script",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Digital Lost & Found System",
  description:
    "A simple and smart way to report lost items, report found items, and find possible matches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${outfit.variable} ${playfair.variable} ${dancingScript.variable}`}
    >
      <body className="relative flex min-h-screen flex-col bg-[#060914] font-sans text-slate-200 antialiased selection:bg-fuchsia-500/30 selection:text-cyan-100">
        <Background3D />
        <I18nProvider>
          <AuthProvider>
            <Navbar />
            <main className="relative z-10 flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
