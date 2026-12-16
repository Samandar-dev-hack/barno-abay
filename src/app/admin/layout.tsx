import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Boshqaruv", template: "%s · Boshqaruv" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-full flex-1 bg-bg">{children}</div>;
}
