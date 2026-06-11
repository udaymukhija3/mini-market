import type { Metadata } from "next";
import Link from "next/link";
import { HowToPlay } from "@/components/HowToPlay";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Market",
  description: "A daily market-making puzzle about hidden value and trade inference."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="border-b border-stone-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link
              className="flex items-center gap-3 text-sm font-semibold text-slate-950"
              href="/"
            >
              <span className="grid size-9 place-items-center rounded-md bg-slate-950 text-white">
                MM
              </span>
              <span>Mini Market</span>
            </Link>
            <nav className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Link className="rounded-md px-3 py-2 hover:bg-stone-100" href="/">
                Today
              </Link>
              <Link className="rounded-md px-3 py-2 hover:bg-stone-100" href="/archive">
                Archive
              </Link>
              <Link className="rounded-md px-3 py-2 hover:bg-stone-100" href="/profile">
                Record
              </Link>
              <HowToPlay />
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
