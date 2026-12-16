import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <p className="text-xs tracking-[0.3em] text-muted uppercase">404</p>
      <h1 className="mt-3 font-serif text-5xl">Bu sahifa topilmadi</h1>
      <p className="mt-4 max-w-md text-muted">Abaya sotuvdan olingan yoki havola noto&apos;g&apos;ri bo&apos;lishi mumkin.</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-8 text-sm font-semibold text-bg">
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}
