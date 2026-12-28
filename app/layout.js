import { Geist, Geist_Mono, Michroma } from "next/font/google";
import "./globals.css";
import Navbar from "@/Component/Navbar";
import { ThemeProvider } from "@/context/ThemeContext";
import { MailProvider } from "@/components/mail/MailProvider";
import Footer from "./HomePage/Footer";
import Backdrop from "@/components/three/Backdrop";

// Michroma config
const michroma = Michroma({
  weight: "400", // Michroma usually only has 400 weight
  subsets: ["latin"],
  variable: "--font-michroma", // Match this with your CSS variable
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Kali Raja, full-stack developer",
  description:
    "Websites and web apps built with React, Next.js, Node.js and SQL. See how the skills in each project connect in 3D.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${michroma.variable} ${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <Backdrop />
          <Navbar />
          <MailProvider>{children}</MailProvider>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
