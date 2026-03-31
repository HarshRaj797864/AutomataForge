import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AutomataForge — Regex to Automata Visualizer",
  description:
    "An interactive web-based visualizer that compiles Regular Expressions into automata (ε-NFA → DFA → Minimal DFA) with step-through animation and string simulation.",
  keywords: [
    "automata",
    "regex",
    "NFA",
    "DFA",
    "finite automaton",
    "Thompson's construction",
    "subset construction",
    "minimization",
    "visualizer",
    "computer science",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
    >
      <body>{children}</body>
    </html>
  );
}
