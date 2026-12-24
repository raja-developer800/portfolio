import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Navbar from "@/Component/Navbar";
import { ThemeProvider } from "@/context/ThemeContext";
import Footer from "./HomePage/Footer";

// Geist — the shadcn/ui typeface (self-hosted via the `geist` package).
// Clean, neutral, premium at every size. Variables: --font-geist-sans / --font-geist-mono.

export const metadata = {
  title: "Portfolio — Building Digital Experiences with Code",
  description:
    "Full-stack developer portfolio: high-performance web applications with Next.js, React, and modern AI integrations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <Navbar />
          {children}
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
