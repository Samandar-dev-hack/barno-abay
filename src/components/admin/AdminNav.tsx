"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/admin/login/actions";

const items = [
  { href: "/admin/buyurtmalar", label: "Buyurtmalar", icon: "M4 6h16M4 12h16M4 18h10" },
  { href: "/admin/mahsulotlar", label: "Mahsulotlar", icon: "M12 3c-2 0-3 1.5-3 3h6c0-1.5-1-3-3-3ZM6 8l-2 13h16L18 8H6Z" },
  { href: "/admin/turkumlar", label: "Turkumlar", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
  { href: "/admin/yetkazish", label: "Yetkazish", icon: "M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 17v2M17 17v2" },
];

function Icon({ d, bold }: { d: string; bold?: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={bold ? 2 : 1.6}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function AdminNav() {
  const path = usePathname();
  return (
    <>
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col border-r border-line bg-surface p-5 md:flex">
        <Link href="/admin/buyurtmalar" className="font-serif text-2xl">
          Abays <span className="italic text-gold-deep">by</span> Barno
        </Link>
        <nav aria-label="Boshqaruv" className="mt-8 flex flex-col gap-1">
          {items.map((i) => {
            const active = path.startsWith(i.href);
            return (
              <Link
                key={i.href}
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm ${active ? "bg-ink text-bg" : "hover:bg-line/50"}`}
              >
                <Icon d={i.icon} />
                {i.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-1 text-sm">
          <Link href="/" target="_blank" className="flex h-11 items-center rounded-xl px-3 text-muted hover:bg-line/50">
            Saytni ochish ↗
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="flex h-11 w-full items-center rounded-xl px-3 text-muted hover:bg-line/50">
              Chiqish
            </button>
          </form>
        </div>
      </aside>
      <nav
        aria-label="Boshqaruv"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {items.map((i) => {
          const active = path.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] ${active ? "font-semibold text-ink" : "text-muted"}`}
            >
              <Icon d={i.icon} bold={active} />
              {i.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function MobileLogout() {
  return (
    <form action={logoutAction} className="md:hidden">
      <button type="submit" className="h-10 rounded-full border border-line px-4 text-sm text-muted">
        Chiqish
      </button>
    </form>
  );
}
