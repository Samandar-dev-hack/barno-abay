"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";

const links = [
  { href: "/katalog", label: "Katalog" },
  { href: "/#biz", label: "Biz haqimizda" },
  { href: "/#aloqa", label: "Aloqa" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { count: cartCount } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="font-serif text-2xl leading-none tracking-wide" onClick={() => setOpen(false)}>
          Abays <span className="italic text-gold-deep">by</span> Barno
        </Link>
        <nav aria-label="Asosiy menyu" className="hidden items-center gap-8 text-sm tracking-wide sm:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-muted transition-colors hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/savat"
            className="relative flex h-11 items-center gap-2 rounded-full px-3 text-sm hover:bg-line/50"
            aria-label={`Savat, ${cartCount} ta mahsulot`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M6 7h12l-1 13H7L6 7Z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            <span className="hidden sm:inline">Savat</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-bg">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-line/50 sm:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Menyuni yopish" : "Menyuni ochish"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Mobil menyu" className="border-t border-line bg-bg px-4 pb-4 sm:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b border-line/60 py-4 font-serif text-2xl"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
