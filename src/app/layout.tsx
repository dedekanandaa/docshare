import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "DocShare", description: "Share HTML documentation safely." };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
