import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Titan Athletic Club | Strength, Coaching & Transformation Hub",
  description:
    "Premium athletic club with interactive BMI & calorie calculator, live memberships, certified coaches, supplements cart, and instant free trial booking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-obsidian text-crisp selection:bg-gold selection:text-obsidian">
        {children}
      </body>
    </html>
  );
}
