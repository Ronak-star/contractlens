import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "ContractLens — find the clauses that matter before you sign",
  description:
    "Upload a contract PDF and ContractLens extracts every clause worth a second look, with a plain-English risk level and page reference.",
  openGraph: {
    title: "ContractLens",
    description: "AI-powered clause and risk extraction for contracts.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
