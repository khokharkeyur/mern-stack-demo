import Link from "next/link";
import { Box, LayoutGrid, LogIn } from "lucide-react";
import "./globals.css";

export const metadata = {
  title: { default: "Stockroom", template: "%s | Stockroom" },
  description: "Manage your product catalog and stock.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="sticky top-0 z-10 border-b border-line bg-white">
          <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:gap-8 sm:px-8">
            <Link href="/products" className="flex items-center gap-2.5 font-bold tracking-tight">
              <span className="rounded-lg bg-pine p-2 text-white"><Box size={18} aria-hidden /></span>
              Stockroom
            </Link>
            <Link href="/products" className="hidden items-center gap-2 text-sm font-medium text-muted hover:text-pine sm:flex">
              <LayoutGrid size={16} aria-hidden /> Products
            </Link>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <Link href="/login" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold hover:bg-canvas">
                <LogIn size={16} aria-hidden className="hidden sm:block" /> Log in
              </Link>
              <Link href="/register" className="button secondary px-3">Register</Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
