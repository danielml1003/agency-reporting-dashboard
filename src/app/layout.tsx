import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Task 9.1 direction: Inter, a variable font, so no weights are listed.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agency reporting",
  description: "Weekly Meta ads reporting for the agency and its brands.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Decision 17: a light theme, the category standard chosen in task 9.1.
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
